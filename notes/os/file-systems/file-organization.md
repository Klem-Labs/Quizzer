---
title: File Organization
subject: os
topic: file-systems
source: operating systems.pdf
source_pages: [75, 76]
printed_pages: ["7.76", "7.77"]
status: in_review
---

# File Organization

**File organization** refers to the logical structuring of the records as determined by the way in which they are accessed. We choose a particular file organization based on:

1. Short access time
2. Ease of update
3. Economy of storage
4. Simple maintenance
5. Reliability

There are five types of file organization: the pile, the sequential file, the indexed sequential file, the indexed file, and the direct or hashed file.

## The pile

![Seven records of different lengths stacked one after another](./assets/pile-file.svg)

1. Data are collected in the order they arrive.
2. The aim is to accumulate a mass of data and save it.
3. Records may have different fields.
4. There is no structure.
5. Records are accessed by exhaustive search.
6. There can be variable-length records.
7. This type of file is encountered when data are collected and stored prior to processing or when data are not easy to organize.

## The sequential file

![A grid in which every record has the same fields and the same length](./assets/sequential-file.svg)

1. A fixed format is used for records.
2. Records are of the same length.
3. All fields are of the same order and length.
4. One field is the key field. It uniquely identifies the record. Records are stored in key sequence.
5. New records are placed in a log file or transaction file.
6. A batch update is performed to merge the log file with the master file.
7. Used in batch applications.
8. Not suitable for interactive applications.

## Indexed sequential file

![A multi-level index points into the main file, and records in the main file point to an overflow file](./assets/indexed-sequential-file.svg)

1. The index provides a look-up capability to quickly reach the vicinity of the desired record.
2. It contains a key field and a pointer to the main file.
3. The index is searched to find the highest key value that is equal to or precedes the desired key value.
4. The search continues in the main file at the location indicated by the pointer.
5. New records are added to an overflow file.
6. The record in the main file that precedes the new record is updated to contain a pointer to it.
7. The overflow file is merged with the main file during a batch update.
8. Multiple levels of index for the same key can be set up to increase efficiency.

## Indexed file

![Exhaustive and partial indexes point to variable-length records in the primary file](./assets/indexed-file.svg)

1. A key field is required for each record.
2. It uses multiple indexes for different key fields.
3. It may contain an exhaustive index, which contains one entry for every record in the main file, or a partial index.
4. Used in applications where timeliness of information is critical and where data are rarely processed exhaustively.

> **[Corrected]** The source captions the indexed sequential figure "Indexed file" and lists these four points under the indexed sequential file. They describe the separate indexed file, which the source names but does not head.

## Direct or hashed file

![A hash table whose entries point to an overflow table when records collide](./assets/hashed-file.svg)

1. This file has the capability to access any block of a known address.
2. A key field is required in each record.
3. There is no concept of sequential ordering.

> **[Added]** The key is hashed to find the record's position in the hash table. If that position is taken, the record goes in the overflow table and is reached through a pointer.

## Comparison

| Organization | Record format | Access | Suits |
| --- | --- | --- | --- |
| Pile | Variable | Exhaustive search | Data collected before processing |
| Sequential | Fixed | In key order | Batch applications |
| Indexed sequential | Fixed | Index, then sequential | **[Added]** Both batch and single-record access |
| Indexed | Variable | Through indexes only | Timely access to single records |
| Direct or hashed | **[Added]** Usually fixed | By hashing the key | **[Added]** Fast access to one record at a time |

## Key facts

- Only the pile has no required structure or key.
- Indexed sequential files add an index and an overflow file to a sequential file.
- An exhaustive index has one entry per record. A partial index covers only some records.

## Commonly confused

- **Indexed sequential and indexed files:** an indexed sequential file keeps records in key order and indexes one key. An indexed file drops the ordering and can index many fields.

## Prerequisites

- [File Concepts](./file-concepts.md)
