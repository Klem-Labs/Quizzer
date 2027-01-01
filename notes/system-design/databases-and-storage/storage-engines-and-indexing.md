---
title: Storage Engines and Indexing
subject: system-design
topic: databases-and-storage
source: "Designing Data-Intensive Applications (Kleppmann)"
source_pages: [92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108]
printed_pages: ["70", "71", "72", "73", "74", "75", "76", "77", "78", "79", "80", "81", "82", "83", "84", "85", "86"]
status: in_review
---

# Storage Engines and Indexing

> **Interview focus:** B-tree vs LSM-tree: which one for which workload, and why. Expect "why is Cassandra fast at writes?" and "why not index every column?"

There are two ways to keep a diary. You can go back and **edit the right page** each time (B-tree). Or you can always **write on the next blank line** and tidy up later (LSM-tree). Almost every database picks one of these.

B-tree structure and insertions are covered in [B-Trees and B+ Trees](../../dbms/indexing/b-trees-and-b-plus-trees.md). Here we compare engines.

## The simplest engine: a log with a hash index

Append every write to a file. Keep a hash map in memory from each key to its position in the file.

- **Write:** append to the end. Sequential, so very fast.
- **Read:** look up the position, one disk read.
- **Space:** old values pile up, so a background job merges files and keeps only the newest value. This is **compaction**.
- **Delete:** append a marker called a **tombstone**.

Limits: **all keys must fit in memory**, and range queries are poor. Good for a small set of keys updated very often, such as play counters.

## LSM-trees

Make one change: keep each file **sorted by key**. Such a file is an **SSTable** (sorted string table).

![Writes go to a log and an in-memory memtable, which is flushed to sorted files that are merged in the background](./assets/lsm-tree.svg)

1. A write goes to a **write-ahead log** on disk, for crash safety, and to an in-memory sorted tree, the **memtable**.
2. When the memtable reaches a few megabytes, it is written out as a new SSTable. Files are never edited afterwards.
3. A read checks the memtable, then the newest SSTable, then older ones.
4. Background compaction merges SSTables, like the merge step of merge sort.

Because files are sorted, the in-memory index can be **sparse**: one key per few kilobytes is enough.

**The slow case** is a key that does not exist, because the read checks every file. A **Bloom filter** per file answers "definitely not here" and skips most of them (see [Cache Invalidation and Failure Modes](../caching/cache-invalidation-and-failure-modes.md)).

Used by LevelDB, RocksDB, Cassandra and HBase.

## B-trees

A B-tree keeps data in **fixed-size pages** (traditionally 4 KB) and **overwrites them in place**. Each page points to hundreds of children, so the tree is very shallow.

**[Added]** With a branching factor of 500 and 4 levels, a B-tree can address $500^4 = 62.5$ billion keys. Upper levels sit in memory, so a lookup usually costs one or two disk reads.

A page split changes several pages. A crash in the middle would corrupt the tree, so each change goes to a **write-ahead log (WAL)** first. Concurrent access needs lightweight locks called latches.

## Side by side

| | B-tree | LSM-tree |
| --- | --- | --- |
| Write | Find the page, overwrite it (random) | Append, flush in bulk (sequential) |
| Strength | Fast, **predictable** reads | High **write** throughput |
| Copies of a key | Exactly one | Several, until compaction |
| Space | Half-empty pages waste some | Compresses well |
| Typical pain | Random writes | Compaction competes with live traffic, so p99 can spike |
| Transactions | Easy to lock key ranges in the tree | Harder |
| Found in | PostgreSQL, MySQL InnoDB, Oracle | Cassandra, RocksDB, HBase |

"LSM for writes, B-tree for reads" is a **rule of thumb**. Both write data more than once (**write amplification**): B-trees to the WAL and the page, LSM-trees during each merge. Benchmark with your own workload.

## Other indexes

**Secondary index:** an index on something other than the primary key, such as `email`. Many rows may share a value.

**Where does the row live?**

| Type | The index holds | Effect |
| --- | --- | --- |
| **Clustered** | The full row | One lookup. Only one per table |
| **Nonclustered** | A pointer to the row | An extra hop |
| **Covering** | Some extra columns | Some queries never touch the table |

In MySQL InnoDB the primary key is clustered, and secondary indexes store the primary key. So a lookup by email walks **two** trees.

**Multi-column index:** `(last_name, first_name)` works like a phone book. It finds "Rao" and "Rao, Asha", but not "everyone called Asha". **[Added]** This is the **leftmost prefix rule**. Put equality columns first and the range column last.

**Geospatial:** "restaurants in this map square" needs latitude **and** longitude together. A normal index narrows only one of them. Use an **R-tree** (PostGIS), or turn the two numbers into one with a space-filling curve (**geohash** **[Added]**).

**Full-text:** see [Full-Text Search and Inverted Indexes](../search/full-text-search-and-inverted-indexes.md).

## In-memory databases

RAM is cheaper than it was, and many datasets fit. Products such as Redis and VoltDB keep everything in memory and protect it with a log on disk, snapshots or replicas. They also make data structures like priority queues and sets easy to offer.

## Why not index everything?

Each index speeds up some reads and **slows down every write**, because it must be updated too. It also uses disk and memory. Add an index for a query you really run, and drop unused ones.

## Key facts

- An LSM-tree turns random writes into sequential ones: memtable, then sorted files, then compaction.
- A B-tree updates fixed-size pages in place and uses a write-ahead log for crash safety.
- LSM-trees usually favour writes. B-trees usually favour reads and predictable latency.
- A Bloom filter lets an LSM-tree skip files that cannot contain the key.
- A tombstone marks a deleted key until compaction removes it.
- A multi-column index helps only queries that use its leftmost columns.
- Every extra index makes writes slower.

## Commonly confused

- **Memtable vs SSTable:** The memtable is sorted data in memory. An SSTable is sorted data on disk that never changes.
- **WAL vs LSM log segments:** A WAL exists for crash recovery. SSTable segments are the data itself.
- **Clustered vs covering index:** A clustered index holds the entire row. A covering index holds just the extra columns a query needs.
- **Compaction vs compression:** Compaction drops old versions of keys. Compression encodes the same data in fewer bytes.

## Prerequisites

- [Choosing a Database](./choosing-a-database.md)
- [B-Trees and B+ Trees](../../dbms/indexing/b-trees-and-b-plus-trees.md)
- [Index Basics](../../dbms/indexing/index-basics.md)
