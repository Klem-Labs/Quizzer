---
title: Index Basics
subject: dbms
topic: indexing
source: dbms notes.pdf
source_pages: [81, 85, 86]
printed_pages: ["4.82", "4.86", "4.87"]
status: in_review
---

# Index Basics

**Indexes** are auxiliary access structures used to speed up the retrieval of records in response to certain search conditions. They provide alternative ways of accessing the records without affecting the physical placement of records on disk.

An index file consists of records, called **index entries**, of this form:

| Search key | Pointer |
| --- | --- |

1. Index files are typically much smaller than the original file.
2. Any field of the file can be used to create an index, and multiple indexes on different fields can be constructed on the same file.
3. To find a record, the index is accessed first. It points to one or more blocks in the file where the required records are located.
4. In an **ordered index**, the entries are sorted on the search key value, like the author catalogue in a library.

The most common types are based on ordered files (single-level indexes) and on tree data structures (multilevel indexes, B+ trees).

> **[Corrected]** The source also says that the entire index file is loaded into main memory, and that "index file" is a synonym for "database file". An index is separate from the data file, and a large index is read block by block.

## Dense index

An index record appears for every search key value in the file.

**Example:** The data file, ordered by branch:

| Account | Branch | Balance |
| --- | --- | --- |
| A-217 | Brighton | 750 |
| A-101 | Downtown | 600 |
| A-110 | Downtown | 300 |
| A-215 | Mianus | 400 |
| A-102 | Perryridge | 800 |

The dense index on branch:

| Search key | Points to the first record |
| --- | --- |
| Brighton | A-217 |
| Downtown | A-101 |
| Mianus | A-215 |
| Perryridge | A-102 |

> **[Corrected]** The arrows in the source's figure are misaligned with the rows. The table above shows the intended pointers.

## Sparse index

Index records appear for only some of the search key values. It is applicable when the records are sequentially ordered on the search key.

![Sparse index with entries Brighton, Mianus and Redwood, pointing to the first record of each of these branches](./assets/sparse-index.svg)

**[Added]** To find Perryridge, take the largest index entry not greater than Perryridge, which is Mianus, and scan the file from there.

| | Dense index | Sparse index |
| --- | --- | --- |
| Entries | One for every search key value | Only some search key values |
| Space | More | Less |
| Maintenance for insertions and deletions | More | Less |
| Locating a record | Faster | Slower |
| File must be ordered on the search key | No | Yes |

## Index update

### Record deletion

If the deleted record was the only one with its search key value, the index is updated as well:

- **Dense index:** the search key is deleted from the index.
- **Sparse index:** if the index has an entry for the deleted value, it is replaced by the next search key value in the file. If the next value already has an index entry, the entry is deleted instead of being replaced.

### Record insertion

- **Dense index:** if the search key value does not appear in the index, it is inserted.
- **Sparse index** with an entry for each block: no change is needed unless a new block is created. In that case, the first search key value appearing in the new block is inserted into the index.

## Key facts

- A sparse index needs a file ordered on the search key.
- An index speeds up searches. **[Added]** It slows down insertions, deletions and updates.

## Commonly confused

- **Search key and primary key:** a search key is any field used to look up records. It need not be unique.

## Prerequisites

- [File Organizations and Sorted Files](../file-organization/file-organizations-and-sorted-files.md)
