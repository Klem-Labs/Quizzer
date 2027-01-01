---
title: Consensus and Coordination
subject: system-design
topic: distributed-systems-and-building-blocks
source: "Designing Data-Intensive Applications (Kleppmann)"
source_pages: [365, 366, 367, 368, 369, 370, 371, 372, 373, 374, 375, 376, 377, 378, 379, 380, 381, 382, 383, 384, 385]
printed_pages: ["343", "344", "345", "346", "347", "348", "349", "350", "351", "352", "353", "354", "355", "356", "357", "358", "359", "360", "361", "362", "363"]
status: in_review
---

# Consensus and Coordination

> **Interview focus:** How **two-phase commit** works and why it blocks, how **Raft** elects a leader, and when to use ZooKeeper or etcd. "Implement it yourself" is always the wrong answer.

Five friends choose a restaurant by text message. Messages get lost and phones die. They must still end up at **one** place. Getting several machines to agree on one thing, in spite of failures, is **consensus**.

You need it to elect a leader, to hand out a lock, to keep a username unique, and to commit a transaction over several nodes.

## Two-phase commit (2PC)

**The problem:** an order changes two databases. Either both must commit, or neither. Just sending "commit" to both is not safe, because one could refuse after the other has said yes.

It is like a wedding. The registrar asks each person "do you?" Only when both have said yes are they married, and then nobody can take it back.

![The coordinator asks both databases to prepare, collects the votes, writes its decision, and tells both to commit](./assets/two-phase-commit.svg)

1. **Prepare:** the coordinator asks, "can you commit?" A "yes" is a **promise**: the data is safely on disk, and nothing can stop it.
2. **Commit:** if all said yes, the coordinator writes the decision to its log and tells everyone. This is the point of no return. If anybody said no, all abort.

**The weakness:** a database has voted yes, and now the **coordinator dies**. The database may not commit and may not abort. It is **in doubt**, and it **holds its locks** while it waits. Other transactions pile up behind it. 2PC is a **blocking** protocol.

- Three-phase commit tries to fix this, but assumes limited network delays, so it is not safe in practice.
- **XA** is a standard for 2PC over different products. It is known for its operational pain.
- 2PC **inside one** database system (Spanner, CockroachDB) works well, because there the coordinator itself is replicated by consensus.
- Between microservices, people normally prefer a **saga** ([Delivery Semantics and Reliability](../queues-and-stream-processing/delivery-semantics-and-reliability.md)).

## What real consensus promises

- **Agreement:** no two nodes decide differently.
- **Integrity:** no node decides twice.
- **Validity:** the decided value was proposed by someone.
- **Termination:** nodes that are alive do decide in the end.

The first three must hold **always**. The last needs a **majority** to be alive.

| Nodes | Majority | Failures survived |
| --- | --- | --- |
| 3 | 2 | 1 |
| 4 | 3 | 1 |
| 5 | 3 | **2** |
| 7 | 4 | 3 |

So use an **odd** number: a fourth node costs more and adds nothing.

The **FLP result** proves that no algorithm can **always** reach consensus if it may not use clocks at all. Real systems use timeouts, and so they get there in practice.

## Raft

Known algorithms are Paxos, Raft, Zab (in ZooKeeper) and Viewstamped Replication. Raft was designed to be easy to understand. The details here are **[Added]**.

**The idea:** elect a leader for a numbered **term**, and let it put all writes in order.

**Electing a leader**

1. Followers expect a regular **heartbeat** from the leader.
2. If none comes within a random time (say 150 to 300 ms), a follower becomes a **candidate**. It starts a new term and votes for itself.
3. Each node votes **once per term**, and only for a candidate whose log is at least as up to date as its own.
4. A majority makes it the leader. The random times make a tie unlikely.

**Writing**

![The leader has stored entry c on four of five nodes, so it is committed even though one follower is down](./assets/raft.svg)

1. The leader adds the entry to its log and sends it to the followers.
2. Once a **majority** has stored it, it is **committed**, and the client gets its answer.
3. A follower that was down catches up later.

**Why there is no split brain:** two majorities of the same group always **share a node**. So a new leader must be known to at least one node that has every committed entry. An old leader that comes back sees the higher term and steps down.

| | 2PC | Raft and friends |
| --- | --- | --- |
| Needs a yes from | **Everyone** | A **majority** |
| The leader or coordinator dies | Stuck | A new one is elected |
| Purpose | Different nodes commit **different parts** together | All nodes agree on the **same** log |

## The price of consensus

- Every write waits for a majority: one round trip, more across regions.
- You need at least 3 nodes, and without a majority nothing is written.
- On a bad network, leaders are elected again and again, and little work is done.

So use it for **small, important** data: who is the leader, which shard is where. Do not send all your application data through it.

## ZooKeeper and etcd

These give you consensus as a service. They hold small amounts of data in memory on 3 or 5 nodes, and offer:

| Feature | Used for |
| --- | --- |
| Atomic compare-and-set | Locks, leader election |
| Everything in one order (`zxid`, revision) | [Fencing tokens](./clocks-pauses-and-partial-failures.md) |
| Sessions and **ephemeral** keys | The key disappears if the client dies, so the lock is freed |
| Watches | "Tell me when this changes" |

**Leader election with etcd** **[Added]**: each candidate tries to create the key `/leader` with a lease of 10 seconds. One succeeds, and renews it. The others watch the key. If the leader dies, the lease ends, the key vanishes, and they try again.

**Who uses them?** Kubernetes stores its state in etcd. HBase uses ZooKeeper. **[Added]** Kafka used ZooKeeper for years and has replaced it with its own Raft (KRaft).

You seldom call them directly. In an interview, say "the lock service is etcd", and mention the fencing token.

## Key facts

- Two-phase commit needs a yes from every participant and can block if the coordinator dies.
- A prepared participant has to hold its locks until it learns the decision.
- Consensus needs only a majority, so $2f + 1$ nodes survive $f$ failures.
- Raft elects one leader per term, and an entry is committed once a majority has stored it.
- Any two majorities overlap, which prevents split brain.
- Use consensus for small coordination data, not for all application data.
- ZooKeeper and etcd offer locks, leader election, watches and ordered operations.

## Commonly confused

- **2PC vs 2PL:** Two-phase commit makes several nodes commit together. Two-phase locking isolates transactions.
- **2PC vs consensus:** 2PC needs all participants. Consensus needs a majority.
- **Raft vs Paxos:** They solve the same problem. Raft is organised around a strong leader and is easier to follow.
- **Quorum in Dynamo vs quorum in Raft:** In Dynamo, overlapping reads and writes make stale data unlikely. In Raft, the majority decides one official order.

## Prerequisites

- [Consistency Models and Ordering](./consistency-models-and-ordering.md)
- [Clocks, Pauses and Partial Failures](./clocks-pauses-and-partial-failures.md)
- [Transactions and Isolation](../distributed-data/transactions-and-isolation.md)
