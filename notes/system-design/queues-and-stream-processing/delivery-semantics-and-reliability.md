---
title: Delivery Semantics and Reliability
subject: system-design
topic: queues-and-stream-processing
source: "System Design Interview (Alex Xu); Designing Data-Intensive Applications (Kleppmann)"
source_pages: ["SDI 190", "SDI 191", "DDIA 450", "DDIA 453", "DDIA 454", "DDIA 482", "DDIA 483", "DDIA 484"]
printed_pages: ["428", "431", "432", "460", "461", "462"]
status: in_review
---

# Delivery Semantics and Reliability

> **Interview focus:** "What if the message is processed twice?" The answer is **at-least-once delivery plus an idempotent consumer**. Then the outbox and the saga, for work that spans several services.

You send a parcel and get no confirmation. Was it lost, or was only the receipt lost? You cannot know. Send another and they may get two. Do nothing and they may get none. **Every network has this problem.**

## Three promises

| Semantics | How | Risk | Use for |
| --- | --- | --- | --- |
| **At most once** | Confirm, **then** process | Lost messages | Metrics, where a gap is fine |
| **At least once** | Process, **then** confirm | Duplicates | Nearly everything |
| **Effectively once** | At least once, and duplicates have no effect | More work for you | Payments, orders, email |

"Exactly-once **delivery**" over an unreliable network is not possible in general. What you can get is exactly-once **effect**. Kafka's "exactly once" covers its own topics and state. It cannot unsend an email.

## Idempotency: make duplicates harmless

An operation is **idempotent** if doing it twice gives the same result as doing it once. A lift button is idempotent. "Add 100 to the balance" is not.

1. **Write it so that it is:** `SET status = 'paid'` rather than `balance = balance + 100`.
2. **Remember what you have done:** give each message a unique ID and store it **in the same transaction** as the effect.
3. **Use the log position:** store the last offset together with the result, and skip anything at or before it.

```sql
BEGIN;
INSERT INTO processed_messages (message_id) VALUES ('evt_91') ON CONFLICT DO NOTHING;
-- if 0 rows were inserted, it is a duplicate: stop here
UPDATE accounts SET balance = balance + 100 WHERE id = 7;
COMMIT;
```

**[Added]** For APIs, the client sends an **idempotency key** with the request. Payment providers such as Stripe do this: retry with the same key and you get the first result back, not a second charge ([REST API Design](../apis-and-communication/rest-api-design.md)).

If the effect is **outside** your database, such as an SMS, a tiny chance of a duplicate always remains. Decide which is worse, twice or never.

## Retries and the dead-letter queue

**[Added]**

- **Temporary failure** (timeout, 503): retry with growing, random delays ([Resilience and Fault Tolerance](../monitoring-and-resilience/resilience-and-fault-tolerance.md)).
- **Permanent failure** (broken message): a retry never helps. This is a **poison message**, and it can block the queue forever.

After, say, 5 attempts, move it to a **dead-letter queue (DLQ)**. Work continues, and a person can look at it, fix the bug, and send it back. **Set an alert on the DLQ**, or it becomes a place where data quietly disappears.

## Order

- Order holds only within a partition or a FIFO group. So use the **entity** as key: all events of `order_42` in one partition.
- Retries can reorder messages. Put a **version number** on events and ignore older ones.
- Ask whether you need order at all. Usually you need it per user or per order, never for the whole system.

## Backpressure

When producers are faster than consumers, something must give: add consumers, slow the producers (block, or answer 429), or drop the least important work. An **unlimited** buffer only hides the problem until memory runs out.

## The transactional outbox

**[Added]** An order service must save the order **and** publish "order placed". If it crashes between the two, the systems disagree. This is the dual-write problem again.

![The order and its event are saved in one transaction, then a relay publishes the event](./assets/outbox.svg)

1. In **one** database transaction, insert the order and insert the event into an `outbox` table.
2. A **relay** reads the outbox (by polling, or with [CDC](./stream-processing-and-cdc.md)) and publishes the events.
3. It marks them as sent.

If the relay crashes after publishing but before marking, it publishes again. That is at-least-once, so consumers must be idempotent. The mirror image, remembering processed IDs, is called an **inbox**.

## Sagas

**[Added]** Booking a trip needs a flight, a hotel and a payment, in three services with three databases. You cannot use one transaction. A **saga** is a chain of local transactions, each with an **undo**:

| Step | Do | Undo (compensation) |
| --- | --- | --- |
| 1 | Reserve the flight | Cancel the flight |
| 2 | Reserve the hotel | Cancel the hotel |
| 3 | Charge the card | Refund |

If step 3 fails, run the undos for 2 and then 1.

| | Choreography | Orchestration |
| --- | --- | --- |
| How | Each service reacts to events | A coordinator tells each what to do |
| Good | No central piece | The flow is visible in one place |
| Bad | Hard to follow beyond 3 or 4 steps | One more service to run |

There is **no isolation**: others can see a flight reserved by a trip that is later cancelled. Use states like `pending` to show that. Compare with [two-phase commit](../distributed-systems-and-building-blocks/consensus-and-coordination.md), which is stricter but can block.

## Durable execution

**[Added]** Tools such as Temporal and AWS Step Functions let you write a long process as ordinary code. They save the result of each finished step. After a crash, the process continues **from where it stopped**, even if one step is "wait 3 days". They replace a lot of hand-written state tables and retry code. Individual steps can still run twice, so they too must be idempotent.

## Key facts

- At-most-once can lose messages. At-least-once can repeat them.
- Effectively-once processing is at-least-once delivery plus idempotent handling.
- Store the processed message ID in the same transaction as its effect.
- A dead-letter queue holds messages that keep failing, so they do not block the rest.
- The transactional outbox saves data and its event atomically.
- A saga replaces a distributed transaction with local steps and compensations.
- Order is guaranteed only within a partition, so choose the entity as the key.

## Commonly confused

- **Exactly-once delivery vs exactly-once effect:** Delivery may repeat. The effect is applied once because duplicates are ignored.
- **Saga vs two-phase commit:** A saga commits step by step and undoes on failure. 2PC holds locks until everyone commits together.
- **Outbox vs CDC:** The outbox is a table of events you design. CDC is a way to read changes, and can be used to read the outbox.
- **Retry queue vs dead-letter queue:** A retry queue will try again automatically. A dead-letter queue waits for a person.
- **Compensation vs rollback:** A rollback erases uncommitted changes. A compensation is a new action that reverses a committed one.

## Prerequisites

- [Message Queues and Pub/Sub](./message-queues-and-pubsub.md)
- [Stream Processing and Change Data Capture](./stream-processing-and-cdc.md)
- [Transactions and Isolation](../distributed-data/transactions-and-isolation.md)
