---
title: Consistency Models and Ordering
subject: system-design
topic: distributed-systems-and-building-blocks
source: "Designing Data-Intensive Applications (Kleppmann)"
source_pages: [334, 335, 336, 337, 338, 339, 340, 341, 342, 343, 344, 345, 346, 347, 348, 349, 350, 351, 352, 353, 354, 355, 356, 357, 358, 359, 360, 361, 362, 363, 364]
printed_pages: ["312", "313", "314", "315", "316", "317", "318", "319", "320", "321", "322", "323", "324", "325", "326", "327", "328", "329", "330", "331", "332", "333", "334", "335", "336", "337", "338", "339", "340", "341", "342"]
status: in_review
---

# Consistency Models and Ordering

> **Interview focus:** What does "strongly consistent" mean exactly? Separate **linearizability** from **serializability**, and state **CAP** without the "pick two of three" mistake.

Alice and Bob watch a match on their phones. Alice refreshes and shouts "We won!" Bob refreshes **after hearing her**, and his phone still says "in play". Both asked the same website. The result went **backwards in time**. Linearizability is the promise that this cannot happen.

## Linearizability

The system behaves **as if there were a single copy** of the data, and every operation happens at one instant.

In practice: **once any client has seen the new value, nobody sees the old one again.**

It is also called strong consistency or atomic consistency. During a write, a read may return the old or the new value. But after the first read returns the new value, there is no going back.

**Where you need it:**

- **Locks and leader election:** everybody must agree who has it.
- **Uniqueness:** one username, one seat, never below zero in stock.
- **Two channels:** you save a photo and then send a message to a resizer. If the message is faster than the storage replication, the resizer gets the old photo.

**Where you do not:** likes, feeds, view counts, recommendations.

| Replication | Linearizable? |
| --- | --- |
| Single leader, reading from the leader | **Possibly**, unless a false leader answers |
| Consensus (etcd, ZooKeeper) | **Yes**. Reads may need a special request |
| Multi-leader | No |
| Leaderless, even with $w + r > n$ | **Probably not** |

## Linearizability or serializability

The most popular trap in this area:

| | Linearizability | Serializability |
| --- | --- | --- |
| About | **One** object, such as a row or key | **Many** objects in a transaction |
| Promises | You see the **latest** value | The result equals **some** one-by-one order |
| Real time matters? | **Yes** | No, the order may differ from the clock |
| Belongs to | Replicas and distributed systems | [Transaction isolation](../distributed-data/transactions-and-isolation.md) |

Having both is called **strict serializability**. Spanner offers it.

## CAP, said correctly

CAP is often sold as "consistency, availability, partition tolerance: pick two". That is misleading, as you cannot choose to have no network failures.

> **When the network is partitioned, you choose between linearizable and available.** When it is healthy, you can have both.

Two data centers lose their link:

- **CP:** the side without the majority stops answering or returns errors. Right for a bank balance, or for a lock.
- **AP:** both sides go on, and may disagree for a while. Right for a shopping cart.

**[Added]** **PACELC** completes the thought: if there is a **P**artition, choose **A** or **C**; **E**lse, choose **L**atency or **C**onsistency. The second half matters every day, because strong consistency always costs **speed**: nodes must talk to each other before answering. In fact, most systems drop linearizability for speed, not because of partitions.

## Causality: the middle ground

Often you do not need a single copy. You only need cause **before** effect: a question before its answer, a post before its comments.

- **Total order:** any two events can be compared, like numbers. Linearizability gives this.
- **Partial order:** some events are comparable and others are **concurrent**. Causality gives this, as with branches in Git.

**Causal consistency** is the strongest model that does not slow down because of network delay and stays available when the network fails.

From strong to weak:

| Model | In one line |
| --- | --- |
| **Linearizable** | One copy, always the latest |
| **Causal** | Cause always comes before effect |
| **Read-your-writes, monotonic reads** | Sensible for **one** user ([Replication](../distributed-data/replication.md)) |
| **Eventual** | Equal some day, if the writes stop |

## Lamport timestamps

How can you order events without trusting clocks? Count.

1. Every node keeps a counter.
2. A timestamp is the pair `(counter, node ID)`.
3. Every message carries the highest counter seen. A receiver that is behind **jumps ahead** to it.
4. Compare counters first, and use the node ID to break ties.

If A caused B, then A's timestamp is smaller. But **not the other way round**: a smaller timestamp does not prove a cause. To detect concurrency, you need [version vectors](../distributed-data/multi-leader-and-leaderless-replication.md).

**Their limit:** two people ask for the username `sam` at the same time. Lamport timestamps tell you who won **afterwards**. But the node must answer **now**, and it cannot know if another node is handling a smaller timestamp. You need to know when the order is **final**.

## Total order broadcast

That is what this gives you: all nodes get **the same messages in the same order**, and none is lost. It is like a log that everyone copies.

- Applied to database writes, it is exactly replication.
- **Uniqueness:** add "I claim `sam`" to the log and read the log. The first claim wins.
- The position in the log is a natural fencing token.

It turns out that total order broadcast, a linearizable compare-and-set and **consensus** are the **same problem**: solve one, and you have the others. That leads to [Consensus and Coordination](./consensus-and-coordination.md).

## Key facts

- Linearizability makes a replicated system behave like one copy of the data.
- Linearizability is about the recency of one object. Serializability is about transactions over many.
- CAP says that during a network partition you choose between linearizability and availability.
- Strong consistency costs latency even when the network is healthy.
- Causal consistency keeps cause before effect and does not need a total order.
- A Lamport timestamp is a pair of counter and node ID that respects causality.
- Total order broadcast is equivalent to consensus.

## Commonly confused

- **Linearizability vs serializability:** The first guarantees the latest value of one item. The second guarantees that transactions do not interfere.
- **CAP consistency vs ACID consistency:** In CAP it means linearizability. In ACID it means that your data follows its rules.
- **Lamport timestamp vs version vector:** Lamport gives a total order but hides concurrency. Version vectors can tell you that two writes were concurrent.
- **Causal vs eventual consistency:** Causal keeps related events in order. Eventual only promises that copies agree in the end.
- **Partition tolerance vs sharding:** The P in CAP is a broken network link, not the splitting of data.

## Prerequisites

- [Replication](../distributed-data/replication.md)
- [Multi-Leader and Leaderless Replication](../distributed-data/multi-leader-and-leaderless-replication.md)
- [Transactions and Isolation](../distributed-data/transactions-and-isolation.md)
- [Clocks, Pauses and Partial Failures](./clocks-pauses-and-partial-failures.md)
