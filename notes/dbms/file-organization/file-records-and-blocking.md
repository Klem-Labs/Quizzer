---
title: File Records and Blocking
subject: dbms
topic: file-organization
source: dbms notes.pdf
source_pages: [82, 83]
printed_pages: ["4.83", "4.84"]
status: in_review
---

# File Records and Blocking

## Records

Data is usually stored in the form of **records**. Each record is a collection of related data values, where each value is made of one or more bytes and corresponds to a particular **field** of the record. Records describe entities and their attributes.

A collection of field names and their corresponding data types constitutes a **record type** or **record format**.

A **file** is a sequence of records:

- **Fixed-length records:** every record in the file has exactly the same size.
- **Variable-length records:** different records have different sizes.

## Blocking factor

The records of a file must be allocated to disk blocks, because a block is the unit of data transfer between disk and memory.

For block size $B$ bytes and fixed-length records of $R$ bytes, with $B \geq R$, the **blocking factor** is the number of records per block:

$$bfr = \lfloor B / R \rfloor$$

The unused space in each block is $B - (bfr \times R)$ bytes.

The number of blocks needed for a file of $r$ records is:

$$b = \lceil r / bfr \rceil$$

For variable-length records with a spanned organization, each block may store a different number of records. Then $bfr$ is the average number of records per block.

**[Added] Example:** With $B = 512$, $R = 100$ and $r = 1000$, $bfr = 5$, the unused space is 12 bytes per block, and $b = 200$.

## Unspanned and spanned records

**Unspanned:** records are not allowed to cross block boundaries.

![Block x holds records 1 to 3 and block x+1 holds records 4 and 5, each with unused space at the end](./assets/unspanned-records.svg)

**Spanned:** part of a record can be stored on one block and the rest on another. A pointer at the end of the first block points to the block containing the remainder, in case it is not the next consecutive block on disk.

![Record 4 begins in block x and continues in block x+1, which the pointer P of block x points to](./assets/spanned-records.svg)

| | Unspanned | Spanned |
| --- | --- | --- |
| Space wasted at the end of blocks | Yes | No |
| Records larger than a block | Not possible | Possible, and required in this case |
| Start of each record | At a known location for fixed-length records | Varies |
| Typical use | Fixed-length records with $B > R$ | Variable-length records |

For variable-length records, either organization can be used.

**[Added] Worked numerical — unspanned vs spanned:** For $N = 30{,}000$ records, record size $R = 100\text{ B}$, block size $B = 1{,}024\text{ B}$:

| Organization | Usable bytes/block | Blocking factor ($bfr$) | Blocks needed ($b$) |
| --- | --- | --- | --- |
| Unspanned | $1{,}024$ (24 B wasted/block) | $\lfloor 1{,}024 / 100 \rfloor = 10$ | $\lceil 30{,}000 / 10 \rceil = \mathbf{3{,}000}$ |
| Spanned (no pointer overhead) | $1{,}024$ | $10.24$ (avg) | $\lceil (30{,}000 \times 100) / 1{,}024 \rceil = \mathbf{2{,}930}$ |
| Spanned (with 6 B block pointer) | $1{,}024 - 6 = 1{,}018$ | $10.18$ (avg) | $\lceil (30{,}000 \times 100) / 1{,}018 \rceil = \mathbf{2{,}947}$ |

## Allocating file blocks on disk

1. **Contiguous allocation:** the file blocks are allocated to consecutive disk blocks.
2. **Linked allocation:** each file block contains a pointer to the next file block.
3. **Clusters:** a combination of the two. Clusters of consecutive disk blocks are linked. Clusters are also called **file segments** or **extents**.
4. **Indexed allocation:** one or more index blocks contain pointers to the actual file blocks.

These methods are described in detail in [File Allocation](../../os/file-systems/file-allocation.md).

## Key facts

- $bfr$ uses the floor. The number of blocks uses the ceiling.
- A record larger than a block needs a spanned organization.

## Commonly confused

- **Blocking factor and number of blocks:** the first is records per block, the second is blocks per file.

## Prerequisites

- [Storage Hierarchy and Disks](./storage-and-disks.md)
