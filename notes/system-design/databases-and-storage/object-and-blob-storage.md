---
title: Object and Blob Storage
subject: system-design
topic: databases-and-storage
source: "System Design Interview (Alex Xu); Designing Data-Intensive Applications (Kleppmann)"
source_pages: ["SDI 259", "SDI 260", "SDI 261", "SDI 262", "SDI 275", "SDI 276", "SDI 288", "SDI 289", "SDI 299", "SDI 300", "DDIA 407", "DDIA 408"]
printed_pages: ["385", "386"]
status: in_review
---

# Object and Blob Storage

> **Interview focus:** Any design with photos, videos or files. The expected answer: bytes go to object storage, **metadata** goes to a database, and the client uploads **directly** with a presigned URL.

Think of a coat check. You hand over your coat and get a ticket. You do not care which hook it is on. To get it back, you show the ticket. **Object storage** works that way: give it a file, get it back by its **key**.

## Block, file or object

**[Added]**

| | Block storage | File storage | Object storage |
| --- | --- | --- | --- |
| Feels like | A raw disk | A shared folder | A giant key-value store for files |
| Access | One machine mounts it | Many machines mount it | HTTP: `PUT`, `GET`, `DELETE` |
| Edit in place | Yes | Yes | **No**, replace the whole object |
| Latency | Under 1 ms to a few ms | A few ms | Tens of ms |
| Scale | Size of a volume | Large | Practically unlimited |
| Cost per GB | High | Medium to high | Low |
| Use for | Databases, VM disks | Shared home folders, old apps | Images, video, backups, logs, data lakes |
| AWS example | EBS | EFS | S3 |

## How it is organised

- **Bucket:** a named container.
- **Key:** the object's full name, such as `photos/2026/12/a91f.jpg`.
- **Object:** the bytes plus some metadata.

The slashes are only part of the name. There are no real folders. **[Added]** So "renaming a folder" copies and deletes every object in it.

**[Added]** **How it survives failures.** A gateway checks the request, a metadata index maps the key to places on disk, and storage nodes hold the data across several zones. To save space, providers use **erasure coding**: split data into, say, 8 pieces plus 4 parity pieces. Any 8 of the 12 rebuild it. That costs 1.5× the space and survives 4 losses, while 3 full copies cost 3× and survive 2. S3 is designed for 99.999999999% durability ("eleven nines").

Since 2020, S3 reads see the latest write at once. Older books that call it eventually consistent are out of date.

## Pair it with a metadata database

```sql
CREATE TABLE files (
  id          bigint PRIMARY KEY,
  owner_id    bigint NOT NULL,
  object_key  text   NOT NULL UNIQUE,
  size_bytes  bigint NOT NULL,
  sha256      char(64),
  status      text   NOT NULL,      -- pending, ready, deleted
  created_at  timestamptz NOT NULL
);
```

The database answers "which files does Asha have?" The object store answers "give me these bytes". **Do not put large files in database rows.** They swell backups, fill the cache, and cost far more per gigabyte.

## Uploading directly

If a 2 GB video passes through your API servers, they become expensive pipes. Use a **presigned URL**: a normal URL plus a signature that allows **one action on one key for a short time**.

![The client asks the API for a presigned URL, uploads straight to object storage, and the API records the metadata](./assets/presigned-upload.svg)

1. The client asks the API to upload. The API checks permissions and writes a `pending` row.
2. The API returns a presigned URL, valid for a few minutes.
3. The client sends the bytes straight to object storage.
4. Storage sends an "object created" event, and the row becomes `ready`.

**[Added]** Do not trust the client to report that it finished. Use the storage event, and clean up `pending` rows that are too old.

Downloads work the same way: a presigned or CDN-signed URL for private files, and the [CDN](../networking-and-traffic/cdn.md) for public ones.

## Large files: multipart upload

**[Added]** Split the file into parts of, say, 10 MB. Upload them in parallel, retry only the failed part, then tell the server to join them. A dropped connection at 95% costs one part, not 2 GB. Set a rule that deletes unfinished uploads, because you pay for orphaned parts.

## Saving money

- **Tiers:** move old data to colder, cheaper storage. Cold tiers such as S3 Glacier cost much less to store, but retrieval is slower and is charged. Lifecycle rules do this for you: after 30 days to infrequent access, after a year to archive.
- **Deduplicate:** identical blocks have the same hash, so store them once.
- **Limit versions:** keep the last N, or keep more of the recent ones.
- **Watch the egress:** data leaving the cloud is often the largest part of the bill.

## Key facts

- Object storage holds whole files by key over HTTP and scales almost without limit.
- Objects are replaced, not edited in place.
- Keep bytes in object storage and searchable metadata in a database.
- A presigned URL lets a client upload or download directly, for a limited time.
- Multipart upload sends large files in parts that can be retried one by one.
- Lifecycle rules move old objects to cheaper, colder tiers.
- Erasure coding gives high durability with less space than full copies.

## Commonly confused

- **Object vs block storage:** Object storage serves whole files over HTTP. Block storage is a disk that one machine reads and writes in small pieces.
- **Durability vs availability:** Durability means the data is not lost. Availability means you can reach it right now.
- **Bucket prefix vs folder:** A prefix is only the start of a key. There is no real directory behind it.
- **Presigned URL vs public URL:** A presigned URL expires and allows one action. A public URL works for everyone until you change it.

## Prerequisites

- [Content Delivery Networks (CDN)](../networking-and-traffic/cdn.md)
- [REST API Design](../apis-and-communication/rest-api-design.md)
- [Choosing a Database](./choosing-a-database.md)
