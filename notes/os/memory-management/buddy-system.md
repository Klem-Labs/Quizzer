---
title: Buddy System
subject: os
topic: memory-management
source: operating systems.pdf
source_pages: [56]
printed_pages: ["7.57"]
status: in_review
---

# Buddy System

Both fixed and dynamic partitioning schemes have drawbacks. The **buddy system** is a compromise between them.

## Block sizes

In the buddy system, memory blocks are available of size $2^K$ words, $L \le K \le U$, where:

- $2^L$ = smallest-size block that is allocated
- $2^U$ = largest-size block that is allocated

Generally, $2^U$ is the size of the entire memory available for allocation.

## Allocation

1. If a request of size $S$ such that $2^{U-1} < S \le 2^U$ is made, then the entire block is allocated.
2. Otherwise the block is split into two equal buddies of size $2^{U-1}$.
3. If $2^{U-2} < S \le 2^{U-1}$, then the request is allocated to one of the two buddies. Otherwise, one of the buddies is split in half again.
4. This process continues until the smallest block greater than or equal to $S$ is generated and allocated to the request.

## Lists of holes

1. At any time, the buddy system maintains a list of holes of each size $2^i$.
2. A hole may be removed from the $(i + 1)$ list by splitting it in half to create two buddies of size $2^i$ in the $i$ list.
3. Whenever a pair of buddies on the $i$ list both become unallocated, they are removed from the list and coalesced into a single block on the $(i + 1)$ list.

## Worked example

![A 1 MB block split and merged as requests A, B, C and D arrive and are then released](./assets/buddy-system.svg)

| Step | Block given | Memory layout after the step |
| --- | --- | --- |
| Start | | 1M free |
| Request A = 100K | 128K | A 128K, 128K free, 256K free, 512K free |
| Request B = 240K | 256K | A 128K, 128K free, B 256K, 512K free |
| Request C = 64K | 64K | A 128K, C 64K, 64K free, B 256K, 512K free |
| Request D = 256K | 256K | A 128K, C 64K, 64K free, B 256K, D 256K, 256K free |
| Release B | | A 128K, C 64K, 64K free, 256K free, D 256K, 256K free |
| Release C | | A 128K, 128K free, 256K free, D 256K, 256K free |
| Release A | | 512K free, D 256K, 256K free |
| Release D | | 1M free |

> **[Added]** The layout column lists some free blocks that the figure leaves unlabelled.

## Key facts

- Every block size is a power of 2.
- A request is rounded up to the next power of 2, so 100K gets 128K.
- Only two free buddies of the same size can be merged.

## Commonly confused

- **[Added] Adjacent blocks and buddies:** two free neighbours of equal size are not always buddies. They must come from splitting the same larger block.
- **[Added] Fragmentation:** rounding up causes internal fragmentation (28K for A above). Free blocks that cannot be merged cause external fragmentation.

## Prerequisites

- [Fixed and Dynamic Partitioning](./fixed-and-dynamic-partitioning.md)
