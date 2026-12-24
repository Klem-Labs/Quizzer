---
title: File Organizations and Sorted Files
subject: dbms
topic: file-organization
source: dbms notes.pdf
source_pages: [81, 83]
printed_pages: ["4.82", "4.84"]
status: in_review
---

# File Organizations and Sorted Files

## Taxonomy of file structures

![Files divide into sequential access, using sequential files, and random access, using index files and hashed files](./assets/file-structure-taxonomy.svg)

1. In a **sequential file**, records can only be accessed one after another from beginning to end. They are stored contiguously on the storage device.
2. An **index file** is used to access a record in the data file through an index. See [Index Basics](../indexing/index-basics.md).
3. A **hashed file** computes the location of a record from a field value. See [Hashing](./hashing.md).

**[Added]** A **heap file** stores records in no particular order, usually in order of insertion.

## Sorted files (ordered records)

The records of a file can be physically ordered on disk based on the values of one of their fields, called the **ordering field**. This gives an **ordered** or **sequential file**. If the ordering field is also a key field, with a unique value in each record, it is called the **ordering key** of the file.

### Advantages

1. Reading the records in order of the ordering key is extremely efficient, because no sorting is required.
2. Finding the next record in order usually requires no additional block access, because it is in the same block as the current one.
3. A search condition on the ordering key can use binary search, which is faster than linear search.

### Binary search on blocks

A binary search for disk files can be done on the blocks rather than on the records. For a file with $b$ blocks, it usually accesses $\log_2 b$ blocks, whether the record is found or not. It needs the disk addresses of the file blocks to be available in the file header.

A linear search accesses $b/2$ blocks on average when the record is found, and $b$ blocks when it is not found.

| Type of organization | Access method | Average blocks accessed for a specific record |
| --- | --- | --- |
| Heap (unordered) | Sequential scan (linear search) | $b/2$ |
| Ordered | Ordered scan | $b/2$ |
| Ordered | Binary search | $\log_2 b$ |

**[Added] Example:** For $b = 1024$, a linear search takes 512 block accesses on average, and a binary search takes 10.

### Limitations

Ordered files are rarely used in database applications unless an additional access path, called a **primary index**, is used. This gives an **indexed sequential file**, which further improves the random access time on the ordering key field.

**[Added]** Insertion and deletion are expensive, because the records must remain physically ordered. Ordering gives no advantage for a search on any other field.

## Key facts

- Binary search on blocks costs $\log_2 b$ block accesses.
- A file can be physically ordered on only one field at a time.

## Commonly confused

- **Ordering field and ordering key:** the ordering field may have repeated values. It is an ordering key only if its values are unique.

## Prerequisites

- [File Records and Blocking](./file-records-and-blocking.md)
