---
title: Record Blocking
subject: os
topic: file-systems
source: operating systems.pdf
source_pages: [76, 77]
printed_pages: ["7.77", "7.78"]
status: in_review
---

# Record Blocking

For I/O to be performed, records must be organized as blocks. Given the size of a block, there are three methods of blocking that can be used:

1. Fixed blocking
2. Variable-length spanned blocking
3. Variable-length unspanned blocking

This legend applies to all the figures below:

![Legend: one shading each for waste due to record fit to block size, waste due to block size constraint from fixed record size, and waste due to block fit to track size; blank boxes are gaps due to hardware design](./assets/blocking-legend.svg)

## Fixed blocking

![Each track holds two blocks of two fixed-length records, with waste at the end of each block and each track](./assets/fixed-blocking.svg)

1. Fixed-length records are used and an integral number of records are stored in a block.
2. Possibility of internal fragmentation.
3. Used for sequential files.

## Variable-length spanned blocking

![Records are packed with no gaps inside blocks; records R4, R6 and R9 are each split across two blocks](./assets/variable-spanned-blocking.svg)

Variable-length records are used and are packed into blocks with no unused space. Some records can span two blocks. These do not limit the size of records.

> **[Added]** A record that spans two blocks needs two I/O operations.

## Variable-length unspanned blocking

![Records are never split, so there is unused space at the end of most blocks](./assets/variable-unspanned-blocking.svg)

Variable-length records are used, but spanning is not employed. There is wasted space in most blocks, and record size is limited to the size of a block.

## Comparison

| | Fixed | Variable, spanned | Variable, unspanned |
| --- | --- | --- | --- |
| Record length | Fixed | Variable | Variable |
| Record split across blocks | No | Yes | No |
| Wasted space in blocks | Possible | None | In most blocks |
| Record size limited by block | **[Added]** Yes | No | Yes |

> **[Added]** With fixed blocking, the number of records per block is $\lfloor B / R \rfloor$ and the waste per block is $B - \lfloor B / R \rfloor \times R$, where $B$ is the block size and $R$ is the record size.
>
> **Example:** For $B = 1024$ bytes and $R = 300$ bytes, each block holds $\lfloor 1024 / 300 \rfloor = 3$ records (900 bytes used), leaving $1024 - 900 = 124$ bytes wasted per block.

## Key facts

- Only spanned blocking lets a record be larger than a block.
- Spanned blocking wastes no space within blocks.

## Commonly confused

- **Waste within a block and within a track:** the first arises because records do not fill the block. The second arises because blocks do not fill the track.

## Prerequisites

- [File Organization](./file-organization.md)
