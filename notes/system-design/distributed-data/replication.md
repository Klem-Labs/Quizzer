---
title: Replication
subject: system-design
topic: distributed-data
source: "System Design Interview (Alex Xu); Designing Data-Intensive Applications (Kleppmann)"
source_pages: ["SDI 16", "SDI 17", "SDI 18", "SDI 19", "SDI 20", "DDIA 168", "DDIA 169", "DDIA 170", "DDIA 171", "DDIA 172", "DDIA 173", "DDIA 174", "DDIA 175", "DDIA 176", "DDIA 177", "DDIA 178", "DDIA 179", "DDIA 180", "DDIA 181", "DDIA 182", "DDIA 183"]
printed_pages: ["146", "147", "148", "149", "150", "151", "152", "153", "154", "155", "156", "157", "158", "159", "160", "161"]
status: in_review
---

# Replication

> **Interview focus:** "You added read replicas and users complain their edits vanish. Why?" Know sync vs async, what happens in a failover, and the three lag problems with their fixes.

Replication means keeping **a copy of the same data on several machines**. Why bother?

- **Survive failures:** one machine dies, another has the data.
- **Serve more reads:** spread them over the copies.
- **Be closer to users:** a copy in Mumbai answers Mumbai faster.

Copying data that never changes is trivial. All the difficulty comes from **changes**.

## Single-leader replication

Think of a head office and its branches. Only the head office may change the rule book. Branches get updates and can answer questions.

![A client writes to the leader, which waits for one follower and streams changes to the other](./assets/leader-follower.svg)

1. All **writes** go to the **leader** (also called primary or master).
2. The leader sends each change to its **followers** (replicas) in order.
3. **Reads** can go to the leader or any follower.

This is built into PostgreSQL, MySQL, MongoDB and many others. It suits read-heavy systems: add followers to add read capacity. It does **not** add write capacity, because every node still applies every write. For that you need [sharding](./sharding-and-partitioning.md).

## Synchronous or asynchronous

| | Synchronous | Asynchronous |
| --- | --- | --- |
| The leader replies | After the follower confirms | At once |
| If the leader dies | The follower has everything | The latest writes may be **lost** |
| If a follower dies | Writes **stop** | Nothing happens |
| Speed | Waits for the network | Fast |

Making every follower synchronous is impractical: one broken node would stop all writes. The common compromise is **semi-synchronous**: one follower is synchronous and the rest are asynchronous. If the synchronous one fails, another takes its role.

## When machines fail

**A follower fails:** easy. It knows the last change it applied, and asks the leader for everything after that.

**Adding a new follower** works the same way: copy a snapshot of the leader, then replay the changes made since.

**The leader fails:** hard. This is **failover**:

1. Notice the leader is dead, usually because of a timeout.
2. Choose a new leader, ideally the most up-to-date follower.
3. Send clients and followers to the new leader.

What can go wrong:

- **Lost writes.** With asynchronous replication, the new leader may miss recent changes. Worse, it may **reuse** IDs. At GitHub, a promoted MySQL replica gave out primary keys that Redis already knew, and some users saw other people's data.
- **Split brain.** Two nodes both believe they are the leader and accept writes. The old one must be shut out (**fencing**, see [Clocks, Pauses and Partial Failures](../distributed-systems-and-building-blocks/clocks-pauses-and-partial-failures.md)).
- **The wrong timeout.** Too long means a long outage. Too short means needless failovers, often when the system is already struggling.

## How changes travel

| Method | Sends | Note |
| --- | --- | --- |
| Statement-based | The SQL text | `NOW()` and `RAND()` differ on each replica |
| WAL shipping | Exact disk bytes | Tied to the storage engine and its version |
| **Logical (row-based)** | The changed rows | Works across versions, easy for other tools to read |
| Trigger-based | Whatever you code | Flexible but slow and error-prone |

Row-based logs are also what feed [change data capture](../queues-and-stream-processing/stream-processing-and-cdc.md).

## Replication lag

Followers are usually less than a second behind, but under load it can be minutes. This is **eventual consistency**: stop writing, and sooner or later all copies match. Nobody promises when. Three problems follow:

**1. Your own change disappears.** You edit your profile, refresh, and see the old one, because the read went to a lagging follower. You need **read-your-writes**:

- Read things the user can edit (their own profile) from the leader.
- Or read from the leader for one minute after that user's last write.
- Or remember the position of the last write, and use only followers that have caught up to it.

**2. Time runs backwards.** A comment appears, you refresh, and it is gone, because the second read hit a slower follower. You need **monotonic reads**: send each user to the same replica, for example by hashing the user ID.

**3. The answer comes before the question.** In a sharded database, one shard is slower than another, so an observer sees the reply first. You need **consistent prefix reads**: keep related writes on the same shard.

| Guarantee | Promise |
| --- | --- |
| Read-your-writes | I always see **my own** updates |
| Monotonic reads | Having seen newer data, I never see older data |
| Consistent prefix | I see writes in the order they happened |

## In an interview

**[Added]** A strong line: "I will use one leader with two read replicas in different zones, one of them semi-synchronous. Feeds read from replicas. After a user edits something, their reads go to the leader for a few seconds."

## Key facts

- In single-leader replication, all writes go to the leader and reads can go to any replica.
- Synchronous replication protects data but slows or blocks writes. Asynchronous replication is fast but can lose recent writes.
- Semi-synchronous replication keeps one follower synchronous.
- Failover promotes a follower, and risks lost writes and split brain.
- Read-your-writes, monotonic reads and consistent prefix reads are the three guarantees that hide replication lag.
- Read replicas scale reads, not writes.

## Commonly confused

- **Replication vs sharding:** Replication stores the same data on many nodes. Sharding stores different data on each node.
- **Replication vs backup:** A replica copies mistakes instantly, including a dropped table. A backup lets you go back in time.
- **Read-your-writes vs monotonic reads:** The first is about seeing your own changes. The second is about never moving backwards.
- **Failover vs switchover:** Failover reacts to a crash. A switchover is a planned change of leader.

## Prerequisites

- [Scaling from Zero to Millions of Users](../system-design-foundations/scaling-zero-to-millions.md)
- [Choosing a Database](../databases-and-storage/choosing-a-database.md)
- [Storage Engines and Indexing](../databases-and-storage/storage-engines-and-indexing.md)
