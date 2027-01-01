---
title: Design Google Drive (File Sync)
subject: system-design
topic: case-studies-media-and-storage
source: "System Design Interview (Alex Xu)"
source_pages: [282, 283, 284, 285, 286, 287, 288, 289, 290, 291, 292, 293, 294, 295, 296, 297, 298, 299, 300, 301, 302]
printed_pages: []
status: in_review
---

# Design Google Drive (File Sync)

> **Interview focus:** Change one line of a big file, and **only that block** travels. Know block-level sync, the metadata schema, conflict handling, and why metadata must be strongly consistent.

## Problem & Requirements

Save a file on your laptop, and it appears on your phone. The same question as Dropbox or OneDrive.

**Functional**

- Upload and download files of any type, up to 10 GB.
- **Sync** across devices.
- See older versions.
- Share files, and get notified when they change.
- Not in scope: several people typing in one document.

**Non-functional**

- **Never lose a file.** This comes before everything else.
- Fast sync with little data traffic.
- Encrypted storage.
- Highly available for 10 million daily users.

## Back-of-the-Envelope Estimates

| Quantity | Calculation | Result |
| --- | --- | --- |
| Promised space | 50 million users × 10 GB | 500 PB |
| Uploads | 10 million × 2 ÷ 86,400 | ≈ 240 per second, peak 480 |
| New data **[Added]** | 20 million × 500 KB | 10 TB per day |
| Open connections **[Added]** | One per online device | Millions |

The request rate is modest. The hard parts are **storage**, **correctness**, and many clients that wait for news. **[Added]** Most people never fill their 10 GB, so you do not buy 500 PB on the first day.

## High-Level Architecture

![The laptop sends blocks and metadata separately, and the phone is told about the change and fetches the missing blocks](./assets/file-sync.svg)

- **Block servers** split files into blocks, hash, compress and encrypt them, and store them.
- **Cloud storage** keeps the blocks. **Cold storage** keeps what nobody has opened for months.
- **API servers** handle login, sharing and **metadata**.
- The **metadata DB** knows which blocks make up which version of which file.
- The **notification service** tells other devices that something has changed.
- The **offline queue** keeps changes for devices that are switched off.

As always, the bytes and the metadata take **separate** paths ([Object and Blob Storage](../databases-and-storage/object-and-blob-storage.md)).

## Deep Dives & Bottlenecks

### Blocks and delta sync

Cut each file into blocks of up to **4 MB** (Dropbox's size) and give each block its hash as a name.

- **Delta sync:** you change 1 page of a 400 MB file. That is 100 blocks, and only 1 is sent: **4 MB instead of 400 MB**.
- **Compression:** text shrinks a lot. Photos and videos are already compressed, so skip them.
- **Deduplication:** two blocks with the same hash are stored once.
- **Resuming:** after a broken connection, send only the missing blocks.

**[Added]** **The insertion problem.** With fixed blocks, one letter added at the **beginning** moves everything, and **all** blocks change. **Content-defined chunking** places the cuts by looking at the content, so that only the blocks around the edit change.

**[Added]** **Deduplicate only within an account.** If it works across all users, an instant upload reveals that somebody already has this file.

### Uploading

1. The client sends the metadata, and the file gets the status **pending**.
2. At the same time, the blocks go to the block servers and to storage.
3. When all blocks are there, the status becomes **uploaded**.
4. Only then do the other devices learn that the new version is ready.

**The order matters:** first the blocks, then the version that points to them. The other way round, a device could see a file whose content is missing.

### Downloading

1. The device is told that something changed.
2. It fetches the new metadata: a list of block hashes.
3. It compares this with the blocks it has and downloads **only the missing ones**.
4. It builds the file, and then replaces the old one in a single step **[Added]**.

### How do devices find out?

The source chooses **long polling** and not WebSocket: news comes rarely, and only in one direction. Dropbox does the same. The client keeps a request open. When something changes, it is answered, and the client fetches the changes and asks again. Server-sent events would also fit **[Added]** ([Real-Time Architecture](../apis-and-communication/real-time-architecture.md)).

The message says only "something changed". The details come from the metadata DB. So a lost message does no harm: the next check catches up. **[Added]** Each device remembers a **cursor** and asks, "what changed since 5,120?"

### Conflicts

Two people change the same file while one of them is offline.

- **The first one processed wins.** The second gets a conflict.
- Keep **both**: `report.docx` and `report (Asha's conflicted copy).docx`. The person decides.

Never silently overwrite. **[Added]** To detect it, the client says **which version it edited**. "I changed version 7", but the server is at 8: conflict. This is compare-and-set ([Transactions and Isolation](../distributed-data/transactions-and-isolation.md)).

Why not merge automatically? The system does not understand a photo or a zip file. Google Docs can merge, because it knows the structure and uses OT ([Multi-Leader and Leaderless Replication](../distributed-data/multi-leader-and-leaderless-replication.md)).

### Strong consistency for metadata

Two devices must not see different versions of a file at the same time. So the source uses a **relational database** with [ACID transactions](../../dbms/transactions/transaction-basics.md), and removes the cached entry with each write. The blocks are easier: their name is their hash, so they **never change** and can be cached forever.

### Saving space

- Deduplicate blocks.
- Limit the versions: keep the last 100, or keep many recent ones and fewer old ones.
- Move old data to cold storage.
- **[Added]** **Garbage collection:** delete a block only if **no** version uses it, and only after some waiting time. A mistake here destroys data.

## Data Model / APIs

| Table | Important columns |
| --- | --- |
| `users`, `devices` | The device has a push ID and a cursor |
| `namespaces` | The root folder of a user or team |
| `files` | id, namespace_id, name, parent, **latest_version** |
| `file_versions` | file_id, version, size, created_by. **Never changed** |
| `version_blocks` | file_id, version, **position**, block_hash |
| `blocks` | hash, size, storage key, reference count |

Going back to an old version costs almost nothing: make a new version that points to the old blocks.

```text
POST /v1/files/f1/versions   { "base_version": 7, "blocks": ["h1", "h2", "h9"] }
-> 409 Conflict if the latest version is not 7
-> 200 { "missing": ["h9"] }  send only these blocks
GET  /v1/changes?cursor=5120  (long poll)
```

Splitting the metadata by **namespace** keeps a user's or team's files on one shard.

## Trade-offs & Failure Modes

- **Through block servers, or directly to storage?** Direct is faster, as the data travels once. But each platform (iOS, Android, web) then needs its own code for splitting and encrypting, and a client can be manipulated. The source chooses block servers. **[Added]** Today, many do the hashing in the client and upload with presigned URLs.
- **Small or large blocks?** Small ones save traffic, and make more metadata.
- **The notification server dies:** a million clients reconnect. Use random delays.
- **Storage in one region fails:** read from the copy in another.
- **Block server fails:** another takes over the unfinished job.
- **Load balancer fails:** the standby takes over after missed heartbeats.
- **Deleted by mistake, or ransomware:** older versions are your rescue. Sync alone is **not** a backup.

## Components Used

- [Object and Blob Storage](../databases-and-storage/object-and-blob-storage.md) for blocks and cold storage
- [Real-Time Architecture](../apis-and-communication/real-time-architecture.md) for long polling
- [Transactions and Isolation](../distributed-data/transactions-and-isolation.md) for versions and conflicts
- [Message Queues and Pub/Sub](../queues-and-stream-processing/message-queues-and-pubsub.md) for offline devices
- [Sharding and Partitioning](../distributed-data/sharding-and-partitioning.md) of metadata by namespace
- [Cache Invalidation and Failure Modes](../caching/cache-invalidation-and-failure-modes.md) for the metadata cache
- [Multi-Datacenter and High Availability](../monitoring-and-resilience/multi-datacenter-and-high-availability.md) for surviving a region

## Key facts

- Files are split into blocks named by their hash, with 4 MB as a typical maximum.
- Delta sync sends only the changed blocks.
- Metadata needs strong consistency, so a relational database is used.
- Publish a new version only after all of its blocks are stored.
- In a conflict, the first processed version wins and the other is kept as a copy.
- Long polling fits, because changes are rare and flow from server to client.
- Old versions are lists of blocks, so restoring one is cheap.

## Commonly confused

- **Sync vs backup:** Sync copies every change to all devices, including deletions. A backup keeps an independent older copy.
- **Block servers vs block storage:** Here, block servers prepare pieces of files. Block storage is a raw disk attached to a machine.
- **Delta sync vs deduplication:** Delta sync avoids sending unchanged blocks. Deduplication avoids storing identical blocks twice.
- **File sync vs collaborative editing:** Sync works with whole files and shows conflicts. Collaborative editing merges each keystroke.

## Prerequisites

- [Object and Blob Storage](../databases-and-storage/object-and-blob-storage.md)
- [Transactions and Isolation](../distributed-data/transactions-and-isolation.md)
- [Real-Time Architecture](../apis-and-communication/real-time-architecture.md)
- [Message Queues and Pub/Sub](../queues-and-stream-processing/message-queues-and-pubsub.md)
