---
title: Hashing
subject: dbms
topic: file-organization
source: dbms notes.pdf
source_pages: [83, 84, 85]
printed_pages: ["4.84", "4.85", "4.86"]
status: in_review
---

# Hashing

A **hash file** provides very fast access to records on certain search conditions. The condition must be an equality condition on a single field, called the **hash field**. If the hash field is also a key field of the file, it is called the **hash key**.

A **hash function** (randomizing function) $h$ is applied to the hash field value of a record and gives the address of the disk block in which the record is stored. For most records, a single block access is enough to retrieve the record.

## Internal hashing

For internal files, hashing is implemented as a hash table, an array of records with slots numbered 0 to $M - 1$.

![Hash table with columns NAME, RNO, CLASS and GRADE and slots numbered from 0 to m-1](./assets/internal-hashing.svg)

A common hash function is:

$$h(K) = K \bmod M$$

Non-integer values are transformed into integers first. For character strings, the ASCII codes of the characters can be used.

### Collisions

A **collision** occurs when the hash field value of a record being inserted hashes to an address that already contains a different record. Finding another position is called **collision resolution**:

1. **Open addressing:** starting from the occupied position, the program checks the subsequent positions in order until an empty position is found.
2. **Chaining:** overflow locations are kept, usually by extending the array. The new record is placed in an unused overflow location, and the pointer of the occupied location is set to it. A linked list of overflow records is maintained for each hash address.
3. **Multiple hashing:** a second hash function is applied if the first results in a collision. If that also collides, the program uses open addressing, or applies a third hash function first.

### Choosing M

- For $r$ expected records, choose $M$ so that $r/M$ is between 0.7 and 0.9.
- A prime number for $M$ distributes the hash addresses better when the mod function is used.
- Other hash functions may require $M$ to be a power of 2.

## External hashing

Hashing for disk files is called **external hashing**. The target address space is made of **buckets**, each of which holds multiple records. A bucket is either one disk block or a cluster of contiguous blocks.

The hash function maps a key into a relative bucket number. A table in the file header converts the bucket number into the disk block address.

![Bucket numbers 0 to n-1 index a table of block addresses, which point to buckets on disk](./assets/external-hashing.svg)

Collisions are less severe with buckets, because as many records as fit in a bucket can hash to it without causing problems. When a bucket is full, a variation of chaining is used. Each bucket has a pointer to a linked list of overflow records. These are **record pointers**, which include a block address and a relative record position within the block.

**Example:** With $h(k) = k \bmod 10$ and the keys 22, 25, 31, 32, 57, 62, 74, 81 and 86:

| Bucket | Keys |
| --- | --- |
| 1 | 31, 81 |
| 2 | 22, 32, 62 |
| 4 | 74 |
| 5 | 25 |
| 6 | 86 |
| 7 | 57 |

If each bucket held only two records, one of the records in bucket 2 would go to the overflow list.

> **[Corrected]** The source's figure states $h(k) = k \bmod 10$ but places the keys in other buckets, for example 22 in bucket 0 and 74 in bucket 1. The table above replaces it.

### Static hashing

The scheme above is called **static hashing**, because a fixed number of buckets $M$ is allocated. If each bucket holds at most $m$ records, at most $m \times M$ records fit in the allocated space.

- If there are far fewer records, a lot of space is left unused.
- If there are far more, numerous collisions occur, and retrieval slows down because of long overflow lists.

In either case, $M$ may have to be changed and all the records redistributed with a new hash function, which is time consuming for large files.

## Dynamic file expansion

Dynamic schemes allow the number of buckets to vary with only localized reorganization. The result of the hash function is treated as a string of bits, called the **hash value** of a record.

- **Extendible hashing** stores an access structure (a directory) in addition to the file. This is similar to indexing, but the directory is based on the hash value, while an index is based on the value of the search field itself.
- **Linear hashing** does not require an additional access structure. **[Added]** It splits the buckets one at a time in a fixed order.

### Extendible hashing

The directory is an array of $2^d$ bucket addresses, where $d$ is the **global depth**. The first (high-order) $d$ bits of a hash value give the directory entry, which holds the address of the bucket.

Each bucket stores a **local depth** $d'$, the number of bits on which its contents are based. Several directory entries that share the same first $d'$ bits may point to the same bucket.

![Directory with entries 000 to 111 pointing to buckets A and D with local depth 3 and buckets B and C with local depth 2](./assets/extendible-hashing.svg)

Here $d = 3$. Buckets B (01) and C (10) have local depth 2, so two directory entries point to each. Buckets A (000) and D (111) have local depth 3, so one entry points to each.

> **[Corrected]** The figure shows no bucket for the entries 001 and 110. Every directory entry must point to a bucket. As A and D have local depth 3, 001 and 110 need buckets of their own.

**[Added]** The number of directory entries that point to a bucket is $2^{d - d'}$.

**When a bucket overflows:**

- If $d' < d$, only the bucket is split. Its records are redistributed between two buckets.
- If $d' = d$, the directory is doubled first, so $d$ increases by one.

**Halving:** the directory can be halved if $d > d'$ for all the buckets.

| Advantages | Disadvantages |
| --- | --- |
| Performance does not degrade as the file grows | The directory must be searched first, so retrieval takes two block accesses instead of one |
| No space needs to be reserved for future growth | Doubling or halving the directory is more expensive |
| A split usually affects only one bucket | |
| The space overhead of the directory is negligible | |

## Key facts

- Hashing supports only equality conditions on the hash field.
- Static hashing has a fixed number of buckets.
- The directory doubles only when the overflowing bucket has local depth equal to the global depth.

## Commonly confused

- **Global and local depth:** global depth belongs to the directory, local depth to each bucket. Local depth is never greater than global depth.
- **[Added] Hashing and range queries:** a condition such as `age > 20` gets no help from hashing, because close values are stored in unrelated buckets. Use an ordered index.

## Prerequisites

- [File Organizations and Sorted Files](./file-organizations-and-sorted-files.md)
