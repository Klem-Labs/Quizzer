---
title: Distributed Key-Value Store
subject: system-design
topic: distributed-systems-and-building-blocks
source: "System Design Interview (Alex Xu); Designing Data-Intensive Applications (Kleppmann)"
source_pages: ["SDI 105", "SDI 106", "SDI 107", "SDI 108", "SDI 109", "SDI 110", "SDI 111", "SDI 112", "SDI 113", "SDI 114", "SDI 115", "SDI 116", "SDI 117", "SDI 118", "SDI 119", "SDI 120", "SDI 121", "SDI 122", "SDI 123", "SDI 124", "SDI 125", "SDI 126", "SDI 127", "SDI 128", "SDI 129", "SDI 130", "SDI 131", "DDIA 193", "DDIA 194", "DDIA 195", "DDIA 196", "DDIA 197", "DDIA 198", "DDIA 199", "DDIA 200", "DDIA 201", "DDIA 202", "DDIA 203", "DDIA 204", "DDIA 205", "DDIA 206", "DDIA 207", "DDIA 217", "DDIA 218"]
printed_pages: ["171", "172", "173", "174", "175", "176", "177", "178", "179", "180", "181", "182", "183", "184", "185", "195", "196"]
status: in_review
---

# Distributed Key-Value Store

> **Interview focus:** "Design DynamoDB or Cassandra." It joins everything: partitioning, replication, quorums, conflict handling, failure detection and the storage engine. Be able to follow **one write** from start to finish.

The interface is just two calls: `put(key, value)` and `get(key)`. Like a wall of numbered lockers. All the difficulty is in having **thousands of walls**, some of them broken at any moment.

## Goals

Small values (under 10 KB), huge total size, always writable, low latency, adjustable consistency, and new nodes without downtime.

On one server, a hash table in memory is enough. Compression and moving cold data to disk stretch it a little further. Then you must distribute.

## First decision: CP or AP

If the network splits, do you refuse requests or risk old data? (See [Consistency Models and Ordering](./consistency-models-and-ordering.md).) We build a **Dynamo-style AP** store: always accept writes and sort out conflicts later. For bank balances you would choose CP, with a leader per partition and consensus.

## The building blocks

| Problem | Technique | Explained in |
| --- | --- | --- |
| Spread data, add nodes | Consistent hashing with virtual nodes | [Consistent Hashing](../distributed-data/consistent-hashing.md) |
| Survive failures | $n$ copies on different machines and zones | [Replication](../distributed-data/replication.md) |
| Adjust consistency | Quorum: $w$ and $r$ | [Multi-Leader and Leaderless Replication](../distributed-data/multi-leader-and-leaderless-replication.md) |
| Find conflicts | Vector clocks | Below |
| Notice dead nodes | Gossip | Below |
| Short failures | Sloppy quorum, hinted handoff | Below |
| Long failures | Merkle trees | Below |
| Fast local writes | LSM-tree | [Storage Engines and Indexing](../databases-and-storage/storage-engines-and-indexing.md) |

There is **no leader**. Every node has the same duties, so there is no single point of failure.

## One write from start to finish

![A coordinator sends the write to the replicas, and a healthy node keeps a hint for the one that is down](./assets/kv-store.svg)

1. The client contacts **any** node, which becomes the **coordinator** for this request.
2. It hashes the key, finds the position on the ring, and takes the next $n = 3$ different servers.
3. It sends the write to all three, and answers the client after $w = 2$ confirmations.
4. On each node: append to the **commit log**, put into the **memtable**, and later flush to an **SSTable**.

**One read:** ask the replicas, wait for $r = 2$, compare versions, return the newest. On each node, look in the memtable first, then let **Bloom filters** pick the SSTables worth opening. If one replica was behind, write the new value back (**read repair**).

## Conflicts: vector clocks

Two clients update the same key at the same time, through different nodes. Each value carries a list of `(server, counter)`:

| Step | Handled by | Clock |
| --- | --- | --- |
| D1: first write | Sx | `[Sx:1]` |
| D2: based on D1 | Sx | `[Sx:2]` |
| D3: based on D2 | Sy | `[Sx:2, Sy:1]` |
| D4: **also** based on D2 | Sz | `[Sx:2, Sz:1]` |
| D5: a client merges D3 and D4 | Sx | `[Sx:3, Sy:1, Sz:1]` |

- All counters of X are less than or equal to those of Y: X is older, and **Y replaces it**.
- X is ahead in one place **and** Y in another: **conflict**. Keep both and let the client merge.

> **[Corrected]** SDI calls it a conflict as soon as Y has **any** counter below X's. That alone may just mean that Y is the older one. It is a conflict only if **each** is ahead somewhere.

The list could grow forever, so old entries are dropped after a limit. In rare cases that hides the history and causes a false conflict.

**[Added]** Cassandra avoids all this with **last write wins** for each column. It is simpler, and it loses one of two concurrent writes.

## Noticing dead nodes: gossip

Asking everyone directly needs $n^2$ messages. Instead, nodes **gossip**:

1. Each node keeps a list of all members with a **heartbeat counter**.
2. It regularly raises its own counter and sends its list to a few **random** nodes.
3. They merge it, keep the higher counters, and pass it on.
4. If a counter has not risen for some time, and others agree, the node is marked as down.

News reaches everybody in about $\log n$ rounds, with no central server.

## Short failure: hinted handoff

Node D is down for ten minutes. With a **sloppy quorum**, node E accepts the write, with a note: "this belongs to D". When D returns, E hands it over and deletes its copy.

## Long failure: Merkle trees

D was down for days, or its disk was replaced. Comparing a billion keys one by one would be far too slow.

![Two hash trees differ at the root, in the right branch and in bucket 3, so only that bucket is copied](./assets/merkle-tree.svg)

1. Split the keys into buckets, and hash each bucket.
2. Hash pairs of hashes upwards, until one **root** is left.
3. Compare the roots. Equal? Everything is equal, and you are done after **one** comparison.
4. Not equal? Go down only where the hashes differ.

You copy an amount that matches the **difference**, not the total. With 1 billion keys in 1 million buckets, one wrong bucket means copying about 1,000 keys.

## Losing a data center

Place the $n$ copies in different zones or regions. For speed, wait only for a **local** quorum and let the other region follow.

## Trade-offs to mention

- Only lookups by key. Any other question needs a second table or an index.
- **Hot keys** still hit the same $n$ nodes. Use a cache in front or split the key.
- Deleted data needs **tombstones**, or a node that was away brings it back.
- "Strong" consistency through quorums has holes. For a compare-and-set, you need consensus, as in Cassandra's lightweight transactions.

## Key facts

- A Dynamo-style store is leaderless, and any node can coordinate a request.
- Consistent hashing chooses the nodes, and each key is stored on the next n distinct servers.
- The coordinator replies after w write or r read confirmations.
- Vector clocks separate a newer version from a real conflict.
- Gossip spreads membership and failure information without a central server.
- Hinted handoff covers short failures. Merkle trees repair long ones.
- Comparing Merkle trees finds differing buckets without comparing every key.

## Commonly confused

- **Coordinator vs leader:** A coordinator handles a single request, and any node can be one. A leader orders all writes of a partition.
- **Hinted handoff vs anti-entropy:** Hinted handoff replays writes that a node missed. Anti-entropy compares complete data and repairs differences.
- **Vector clock vs timestamp:** A vector clock detects concurrent writes. A timestamp only picks a winner.
- **Dynamo vs DynamoDB:** Dynamo is the leaderless design from Amazon's paper. DynamoDB is an AWS product with a leader for each partition.
- **Merkle tree vs Bloom filter:** A Merkle tree finds differences between two copies. A Bloom filter tells you that a key is surely absent.

## Prerequisites

- [Consistent Hashing](../distributed-data/consistent-hashing.md)
- [Multi-Leader and Leaderless Replication](../distributed-data/multi-leader-and-leaderless-replication.md)
- [Storage Engines and Indexing](../databases-and-storage/storage-engines-and-indexing.md)
- [Consistency Models and Ordering](./consistency-models-and-ordering.md)
