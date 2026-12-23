---
title: Free Space Management and Volumes
subject: os
topic: file-systems
source: operating systems.pdf
source_pages: [78]
printed_pages: ["7.79"]
status: in_review
---

# Free Space Management and Volumes

In addition to the file allocation table, a **disk allocation table** is also required to know what blocks on the disk are available. Some of the free space management techniques are:

1. Bit tables
2. Chained free portions
3. Indexing
4. Free block list

## Bit tables

This method uses a vector containing one bit for each block on the disk. Each entry of 0 corresponds to a free block and each 1 corresponds to a block in use.

**Advantages:**

1. Easy to find one or a contiguous group of free blocks.
2. Smaller in size.

The amount of memory (in bytes) required for a block bitmap is:

$$\frac{\text{Disk size (in bytes)}}{8 \times \text{file system block size}}$$

> **[Added]** For example, a 16 GB disk with 512-byte blocks needs $2^{34} / (2^3 \times 2^9) = 2^{22}$ bytes = 4 MB.

## Chained free portions

The free portions may be chained together by using a pointer and length value in each free portion.

- This method has negligible space overhead.
- This method is suitable for all file allocation methods.
- The disk will become quite fragmented after some use.
- It is slower for individual block file creation and also for deletion.

## Indexing

It treats the free space as a file and uses an index table (same as in file allocation). The index should be on the basis of variable-size portions rather than blocks.

## Free block list

Here, each block is assigned a number sequentially, and the list of the numbers of all free blocks is maintained in a reserved portion of the disk.

## Volumes

A **volume** is a collection of addressable sectors in secondary memory that an OS or application can use for data storage. The sectors in a volume need not be consecutive on a physical storage device. In the simplest case, a single disk equals one volume.

## Key facts

- A bit table uses one bit per block.
- In this convention, 0 means free and 1 means in use.
- Chained free portions need almost no extra space, because the pointers are kept in the free portions.

## Commonly confused

- **File allocation table and disk allocation table:** the first records which blocks each file uses. The second records which blocks are free.
- **[Added] Bit convention:** some books use 1 for a free block. Check the convention given in a question.

## Prerequisites

- [File Allocation](./file-allocation.md)
