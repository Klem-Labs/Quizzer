---
title: Single-level Ordered Indexes
subject: dbms
topic: indexing
source: dbms notes.pdf
source_pages: [86, 87, 88]
printed_pages: ["4.87", "4.88", "4.89"]
status: in_review
---

# Single-level Ordered Indexes

An index access structure is usually defined on a single field of a file, called the **indexing field**. The values in the index are ordered, so we can do a binary search on it. The index file is much smaller than the data file, so this search is reasonably efficient. **Multilevel indexing** goes further and creates indexes to the index itself.

There are three types of ordered index:

| | Primary index | Clustering index | Secondary index |
| --- | --- | --- | --- |
| Data file ordered on the indexing field | Yes | Yes | No |
| Indexing field | Ordering key | Ordering non-key field | Candidate key or non-key |
| Entries | One per block | One per distinct value | One per record (for a key field) |
| Dense or sparse | Sparse | Sparse | Dense |
| **[Added]** Number per file | At most one of primary or clustering | At most one of primary or clustering | Many |

## Primary index

A **primary index** is an ordered file of fixed-length records with two fields:

1. The primary key value of the first record in a block. This record is called the **anchor record** or **block anchor**.
2. A pointer to that disk block.

There is one index entry ⟨k(i), p(i)⟩ for each block in the data file, so the index is sparse.

![Index entries Abhi, Akram, Watson and Zakir, each pointing to the block whose first record has that name](./assets/primary-index.svg)

Some sample entries, assuming that each NAME is unique:

- ⟨k(1) = Abhi, p(1) = address of block 1⟩
- ⟨k(2) = Akram, p(2) = address of block 2⟩

To retrieve the record with key value $k$, do a binary search on the index to find the entry $i$ with $k(i) \leq k < k(i+1)$, and then retrieve the data block at address $p(i)$.

> **[Corrected]** The source writes $k(i) \leq k \leq k(i+1)$. A record with key $k(i+1)$ is the anchor of the next block.

The index file needs fewer blocks than the data file for two reasons:

1. There are fewer index entries than there are records.
2. Each entry is typically smaller than a data record, because it has only two fields.

If the index has $b_i$ blocks, a search takes $\lceil \log_2 b_i \rceil + 1$ block accesses: a binary search of the index and one access to the data block.

### Worked example

An ordered file has $r = 24{,}000$ records of fixed size $R = 120$ bytes, unspanned, on a disk with block size $B = 512$ bytes.

**Without an index:**

$$bfr = \lfloor 512 / 120 \rfloor = \lfloor 4.26 \rfloor = 4 \text{ records per block}$$

$$b = \lceil 24{,}000 / 4 \rceil = 6000 \text{ blocks}$$

$$\lceil \log_2 6000 \rceil = 13 \text{ block accesses}$$

> **[Corrected]** The source prints 24,000 / 42 in the second step. The blocking factor is 4, and the result 6000 is correct.

**With a primary index**, for an ordering key of $V = 7$ bytes and a block pointer of $P = 5$ bytes:

$$R_i = 7 + 5 = 12 \text{ bytes}$$

$$bfr_i = \lfloor 512 / 12 \rfloor = \lfloor 42.66 \rfloor = 42 \text{ entries per block}$$

There is one entry per data block, so $r_i = 6000$:

$$b_i = \lceil 6000 / 42 \rceil = \lceil 142.86 \rceil = 143 \text{ blocks}$$

$$\lceil \log_2 143 \rceil + 1 = 8 + 1 = 9 \text{ block accesses}$$

> **[Corrected]** The source gives $b_i = 142$, although it writes the ceiling. The final answer of 9 does not change.

### Disadvantage

Insertion and deletion are a major problem. To insert a record in its correct position, we have to move records to make space and also change some index entries.

## Clustering index

If the records of a file are physically ordered on a **non-key** field, which does not have a distinct value for each record, that field is called the **clustering field**. A **clustering index** speeds up the retrieval of records that have the same value for it.

It is an ordered file with two fields: a value of the clustering field, and a pointer to the first block in the data file that has a record with that value. There is one entry for each distinct value, so it is a non-dense index.

Insertion and deletion still cause problems, because the records are physically ordered. To alleviate this, reserve a whole block, or a cluster of contiguous blocks, for each value of the clustering field.

## Secondary index

A **secondary index** provides a secondary means of accessing a file for which some primary access already exists. It may be on a candidate key, which has a unique value in every record, or on a non-key with duplicate values. The second field of an entry is a block pointer or a record pointer. There can be many secondary indexes for the same file.

**On a key field** (a **secondary key**): the records are not physically ordered by this field, so block anchors cannot be used. An index entry is created for each record in the data file, so the index is dense.

**On a non-key field:** an index entry can point to a bucket that contains pointers to all the records with that search key value.

![Secondary index on balance; each balance points to a bucket of pointers to the matching records](./assets/secondary-index.svg)

In this example, the balance 700 occurs in three records, so its bucket holds three pointers. **[Added]** The figure draws the bucket pointers to the records only for 350 and 400.

## Key facts

- Primary index: ordered on a key, one entry per block, sparse.
- Clustering index: ordered on a non-key, one entry per distinct value, sparse.
- Secondary index: not the ordering field, dense.
- Searching with a primary index costs $\lceil \log_2 b_i \rceil + 1$ block accesses.

## Commonly confused

- **Primary and clustering index:** both need a file ordered on the indexing field. The primary index is on a key, the clustering index on a non-key.
- **[Added] Clustered index in SQL Server and MySQL:** there, the term means that the table itself is stored in index order, usually on the primary key.

## Prerequisites

- [Index Basics](./index-basics.md)
- [File Records and Blocking](../file-organization/file-records-and-blocking.md)
