---
title: Multi-Leader and Leaderless Replication
subject: system-design
topic: distributed-data
source: "System Design Interview (Alex Xu); Designing Data-Intensive Applications (Kleppmann)"
source_pages: ["SDI 115", "SDI 116", "SDI 117", "SDI 118", "SDI 119", "SDI 120", "SDI 121", "SDI 123", "DDIA 183", "DDIA 184", "DDIA 185", "DDIA 186", "DDIA 187", "DDIA 188", "DDIA 189", "DDIA 190", "DDIA 191", "DDIA 193", "DDIA 194", "DDIA 195", "DDIA 196", "DDIA 197", "DDIA 198", "DDIA 199", "DDIA 200", "DDIA 201", "DDIA 202", "DDIA 203", "DDIA 204", "DDIA 205", "DDIA 206", "DDIA 207"]
printed_pages: ["161", "162", "163", "164", "165", "166", "167", "168", "169", "171", "172", "173", "174", "175", "176", "177", "178", "179", "180", "181", "182", "183", "184", "185"]
status: in_review
---

# Multi-Leader and Leaderless Replication

> **Interview focus:** Explaining a **write conflict** and how to resolve it, and the quorum rule $w + r > n$ with its limits. This is the core of any Dynamo or Cassandra question.

With one leader, a far-away user pays a long round trip for each write, and if the leader is cut off nobody can write. The two alternatives accept writes in **several places**. The price is always the same: **conflicts**.

## Multi-leader

Each data center has its own leader. Leaders send their changes to one another asynchronously.

| | Single leader | Multi-leader |
| --- | --- | --- |
| Write speed for far users | Crosses the world | Local |
| A data center goes down | Failover needed | The others carry on |
| Unreliable link between sites | Blocks writes | Tolerated |
| Conflicts | None | **Possible** |

You use this idea more often than you think:

- **Offline apps.** A calendar on your phone is a "leader" that syncs later.
- **Collaborative editing.** In a shared document, each person's copy takes edits at once.

Avoid it when a single leader would do. Auto-increment keys, triggers and uniqueness checks all become tricky.

## Write conflicts

Two people rename the same page at the same moment, each on a different leader. Both are told "saved". Only later do the leaders notice. What now?

1. **Avoid it.** Send all writes for one record to the same leader, such as the user's home region. This is the simplest and best choice.
2. **Last write wins (LWW).** Keep the newest timestamp. Simple, but it **silently throws away** data, and clocks are not reliable.
3. **Keep both versions.** Let the application or the user merge them, as Git does.
4. **Merge automatically** with special data types, described below.

Some conflicts are hidden. Two people book the same room for the same hour through different leaders. They wrote **different rows**, yet the result is wrong.

### CRDTs and operational transformation

| | CRDT | Operational transformation (OT) |
| --- | --- | --- |
| Idea | Data types whose merges always agree, in any order | Adjust each edit for the edits made before it |
| Needs a central server | No | **[Added]** Usually yes, in practice |
| Used in | Riak, Redis Enterprise, Figma-like and offline apps | Google Docs |

**[Added]** **The simplest CRDT** is a like counter. Each replica counts only its own likes: `{A: 5, B: 3}`. To merge, take the **maximum** for each replica, then add them up. Merging twice, or in another order, still gives 8.

**[Added]** **OT example.** The text is "cat". You insert "s" at position 3, while a friend inserts "the " at position 0. Your edit must shift to position 7, or you get "thes cat".

## Leaderless replication

Here no node is special. The client (or a coordinator for it) sends each write to **all** $n$ replicas and waits for some of them. Amazon's Dynamo made this popular. Cassandra and Riak follow it.

> The AWS product **DynamoDB** is not the same design as the Dynamo paper. It uses a leader for each partition.

### Quorums

- $n$: number of replicas
- $w$: replicas that must confirm a write
- $r$: replicas that must answer a read

If $w + r > n$, the two groups **must overlap**, so at least one node you read has the latest value. Version numbers tell you which one it is.

![A write reaches nodes 1 and 2, a read asks nodes 2 and 3, and node 2 is in both](./assets/quorum.svg)

| Setting for $n = 3$ | Good for | Downside |
| --- | --- | --- |
| $w=2, r=2$ | The balanced default. Survives one dead node | Moderate speed |
| $w=3, r=1$ | Fast reads | Any dead node blocks writes |
| $w=1, r=3$ | Fast writes | Slower reads, weak durability |
| $w=1, r=1$ | Lowest latency | Stale reads are likely |

> **[Corrected]** SDI says $w + r > n$ guarantees strong consistency. It does not fully. Concurrent writes, a write that only partly succeeded, a sloppy quorum, or unlucky timing can still give an old value. Say "**usually** the latest value", and use consensus when you need certainty ([Consensus and Coordination](../distributed-systems-and-building-blocks/consensus-and-coordination.md)).

### Repairing stale nodes

- **Read repair:** the client sees one old answer among the replies and writes the new value back. Works for keys that are read often.
- **Anti-entropy:** a background job compares replicas and copies what is missing. **Merkle trees** make the comparison cheap ([Distributed Key-Value Store](../distributed-systems-and-building-blocks/distributed-key-value-store.md)).

### Sloppy quorum and hinted handoff

You are cut off from some of the key's home nodes. Should writes fail? A **sloppy quorum** lets **other** nodes accept them for now, with a note about the true owner. When the owner returns, the data is handed back. That is **hinted handoff**, like a neighbour holding your parcel.

You gain write availability. You lose the overlap guarantee until the handoff is done.

## Who wrote first? Version vectors

"At the same time" is not about clocks. Two writes are **concurrent** when **neither knew about the other**. If B was made after seeing A, then B **happened after** A and may safely replace it.

To track this, keep a counter for each replica:

| Version 1 | Version 2 | Meaning |
| --- | --- | --- |
| `{A:2, B:1}` | `{A:3, B:1}` | 2 is newer, so it replaces 1 |
| `{A:2, B:1}` | `{A:1, B:2}` | Each is ahead somewhere: **conflict**, keep both as siblings |

A shopping cart can merge siblings by taking the union. But then an item you removed may come back. So a deletion leaves a marker, a **tombstone**.

## Key facts

- Multi-leader replication gives local writes in each data center but allows write conflicts.
- The best conflict strategy is avoidance: send all writes for a record to one leader.
- Last write wins is simple but can silently discard confirmed writes.
- A quorum needs $w + r > n$ so that the read and write sets overlap.
- Even a strict quorum does not guarantee linearizable reads.
- A sloppy quorum with hinted handoff trades consistency for write availability.
- Version vectors tell you if one write replaced another or if they were concurrent.
- CRDTs merge concurrent changes automatically and always agree.

## Commonly confused

- **Multi-leader vs leaderless:** Multi-leader nodes forward changes to other leaders. In leaderless systems the client or coordinator writes to many replicas itself.
- **Strict vs sloppy quorum:** A strict quorum uses only the key's home replicas. A sloppy quorum accepts stand-in nodes.
- **Read repair vs anti-entropy:** Read repair fixes data when it is read. Anti-entropy fixes it in the background.
- **Concurrent vs simultaneous:** Concurrent means neither write knew of the other, even if they were minutes apart.
- **CRDT vs OT:** A CRDT builds merging into the data type. OT rewrites edits to fit one another.

## Prerequisites

- [Replication](./replication.md)
- [Architecture Trade-offs](../system-design-foundations/architecture-tradeoffs.md)
