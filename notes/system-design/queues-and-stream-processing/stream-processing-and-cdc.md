---
title: Stream Processing and Change Data Capture
subject: system-design
topic: queues-and-stream-processing
source: "Designing Data-Intensive Applications (Kleppmann)"
source_pages: [459, 460, 461, 462, 463, 464, 465, 466, 467, 468, 469, 470, 471, 472, 473, 474, 475, 476, 477, 478, 479, 480, 481]
printed_pages: ["437", "438", "439", "440", "441", "442", "443", "444", "445", "446", "447", "448", "449", "450", "451", "452", "453", "454", "455", "456", "457", "458", "459"]
status: in_review
---

# Stream Processing and Change Data Capture

> **Interview focus:** "How do you keep Elasticsearch in sync with Postgres?" The answer is **change data capture**, not writing to both. Also: event sourcing, CQRS, and event time versus processing time.

A bank passbook does not store only your balance. It lists every deposit and withdrawal. The balance is just the **sum of the list**. This view, where the **events** are the truth and the current state is derived from them, explains everything in this note.

## The problem: many copies of the same data

A product lives in the database, the search index, the cache and the warehouse. How do they stay equal?

**Dual writes** (the app writes to both) look easy but fail in two ways:

- **Race:** client 1 sets X to A, client 2 sets X to B. The database sees A then B. The search index sees B then A. They now disagree **forever**, without any error.
- **Partial failure:** the database write works, and the index write fails.

## Change data capture (CDC)

The database already keeps an ordered list of all its changes: its replication log. CDC **reads that log and publishes it as a stream**. Everybody else follows it, in the same order.

![The app writes only to the database, and a change stream updates the index, the cache and the warehouse](./assets/cdc.svg)

- The database is the one **leader**. The index, cache and warehouse are its **followers**.
- Tools: Debezium **[Added]** reads the PostgreSQL WAL or the MySQL binlog and writes to Kafka.
- **Starting up:** take a snapshot that matches a known log position, then apply the changes after it.
- **Log compaction:** Kafka can keep only the **latest** value for each key. A new consumer can then rebuild everything from the topic without a snapshot.
- It is **asynchronous**, so followers lag a little. A user may not find their new product in search for a second.

## Event sourcing

CDC captures low-level row changes. **Event sourcing** is a design choice in the application: store **what happened** as your source of truth.

| | Change data capture | Event sourcing |
| --- | --- | --- |
| The event says | "Row 7: status changed from A to B" | "Customer cancelled the booking" |
| Does the app know? | No, it uses a normal database | Yes, it is built around events |
| The newest event per key | Is enough | Is **not** enough, you need the history |

A **command** ("book seat 12") can be refused. Once accepted, it becomes an **event** ("seat 12 was booked"), a fact that cannot be refused. So validate **before** you write the event.

**Good:** a full audit trail, easy debugging (replay it), new views from old data. **Hard:** replaying is slow without snapshots, event formats live for years, and **deleting** personal data is difficult. **[Added]** A common trick is to encrypt each user's data with their own key and throw away the key.

## CQRS

**Command Query Responsibility Segregation** means using a different shape for writing than for reading. Writes go to the event log or a normalized database. From it, build as many **read views** as you like: a search index, a denormalized "my orders" table, a dashboard.

The cost is that views lag. After a write, either update that view in the same step, or show the user their own change from the write side (read-your-writes, [Replication](../distributed-data/replication.md)).

**[Added]** Do not use event sourcing or CQRS by default. For most CRUD apps, one database is simpler and better.

## What stream processors do

Programs such as Flink and Kafka Streams read streams and produce new ones:

- **Detect patterns:** three failed logins and then a large transfer.
- **Compute analytics:** orders per minute.
- **Maintain views:** keep a table or cache up to date.
- **Search a stream:** store the queries and run each new event past them ("tell me when a 2-bedroom flat is listed").

## Event time and processing time

You play a game in a tunnel at 10:02. Your phone sends the score at 10:30. Which minute does it count for?

- **Event time:** when it happened (10:02).
- **Processing time:** when the system saw it (10:30).

Use event time for anything meaningful. If a processor is down for 5 minutes and then catches up, processing time would show a false spike.

But then: **when is the 10:02 window complete?** You can never be sure. A **watermark** is the system's estimate that "events before time t have probably all arrived". For late events, either drop and count them, or publish a **correction**.

**[Added]** Phone clocks may be wrong. Record three times: when it happened (device clock), when it was sent (device clock), and when it was received (server clock). The last two reveal the clock error.

## Windows

| Window | Meaning | Example |
| --- | --- | --- |
| **Tumbling** | Fixed length, no overlap | Sales per minute |
| **Hopping** | Fixed length, overlapping | The last 5 minutes, updated each minute |
| **Sliding** | All events within a distance of each other | 3 errors within any 5 minutes |
| **Session** | Ends after a quiet gap | One visit to the website |

## Joining streams

| Join | Example | What it remembers |
| --- | --- | --- |
| **Stream with stream** | A search and its click within an hour | Recent events from both sides |
| **Stream with table** | Add the user's city to each click | A local copy of the table, updated by CDC |
| **Table with table** | Keep each user's timeline up to date | Both tables |

The timing problem: if a tax rate changes, which rate applies to an old order when you reprocess it? Give each version of the rate its own ID and store that ID with the order.

## Key facts

- Dual writes cause permanent disagreement through races and partial failures.
- CDC turns the database's replication log into a stream that other systems follow.
- Event sourcing stores immutable events as the source of truth and derives the state.
- CQRS uses separate models for writing and reading.
- Event time is when something happened. Processing time is when it was handled.
- A watermark estimates when a window is complete. Late events need a policy.
- Tumbling windows do not overlap, hopping windows do, and session windows end after inactivity.

## Commonly confused

- **CDC vs event sourcing:** CDC extracts changes from an ordinary database. Event sourcing makes events the main record by design.
- **Event vs command:** A command is a request that can be refused. An event already happened.
- **Event time vs processing time:** The first comes from the event. The second comes from the clock of the machine processing it.
- **Event sourcing vs CQRS:** Event sourcing is about how you store writes. CQRS is about separate read and write models. Each works without the other.

## Prerequisites

- [Message Queues and Pub/Sub](./message-queues-and-pubsub.md)
- [Replication](../distributed-data/replication.md)
- [Batch Processing](../databases-and-storage/batch-processing.md)
