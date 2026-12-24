---
title: File Allocation
subject: os
topic: file-systems
source: operating systems.pdf
source_pages: [77, 78]
printed_pages: ["7.78", "7.79"]
status: in_review
---

# File Allocation

## Secondary storage management

1. Space (or blocks) must be allocated to files on disk.
2. There is a need to keep track of the space available (free blocks) for allocation to files.
3. Preallocation of blocks can be used to allocate space for files. For this, the maximum size of the file must be known at the time of creation.

## Preallocation versus dynamic allocation

A **preallocation** policy requires that the maximum size of a file be declared at the time of the file creation request. For many applications, it is difficult to estimate the file size.

It is better to use **dynamic allocation**, which allocates space to a file in portions as needed.

## Portion size

The portion size which is allocated to a file may be:

1. Variable, large contiguous portions
2. Blocks

Some strategies for dealing with fragmentation of free space are:

1. **First fit:** Choose the first unused contiguous group of blocks of sufficient size.
2. **Best fit:** Choose the smallest unused group that is of sufficient size.
3. **Nearest fit:** Choose the unused group of sufficient size that is closest to the previous allocation.

## File allocation methods

### Contiguous allocation

Here, a single set of blocks is allocated to a file at the time of creation. Only a single entry in the file allocation table is created, consisting of the starting block and length of the file. It exhibits external fragmentation and needs compaction.

![File A uses blocks 2 to 3, File B blocks 5 to 8 and File C blocks 10 to 15](./assets/contiguous-allocation.svg)

| File name | Start block | Length | Blocks used |
| --- | --- | --- | --- |
| File A | 2 | 2 | 2, 3 |
| File B | 5 | 4 | 5, 6, 7, 8 |
| File C | 10 | 6 | 10 to 15 |

> **[Corrected]** In the figure, block 8 is shaded like File A. By the table, it belongs to File B.

### Linked or chained allocation

The allocation is done on the basis of individual blocks. Each block contains a pointer to the next block in the chain. Only a single entry is created in the file allocation table.

- There is no external fragmentation.
- It is best for sequential files.
- There is no accommodation of the principle of locality.
- If the block size is $n$ units, then only $n - 1$ units of data are stored and 1 unit stores the link information.

![File A starts at block 5 and its chain visits blocks 8, 1, 6 and 13](./assets/chained-allocation.svg)

The chain of File A is 5 → 8 → 1 → 6 → 13. The value –1 in block 13 marks the end of the chain.

> **[Corrected]** The numbers inside blocks 5, 1 and 6 of the figure do not match its arrows. Following the arrows, the pointers should be 8 in block 5, 1 in block 8, 6 in block 1 and 13 in block 6. The "End" entry, left blank in the figure, is 13.
>
> **[Added]** The source's text says the table entry holds the starting block and length, while its figure shows start and end. Both forms are used.

### Indexed allocation

The file allocation table contains a separate one-level index for each file. The index has one entry for each portion allocated to the file. The file allocation table contains the block number for the index. If a file requires $n$ blocks, then $n + 1$ blocks are used, where the first block contains index information (pointers to data blocks).

**With block pointers:**

![File B has index block 10, which lists data blocks 1, 2, 6 and 7](./assets/indexed-allocation-block-pointers.svg)

File B has index block 10, which points to data blocks 1, 2, 6 and 7.

**With variable-length portions:**

![File A has index block 14, which lists a portion of length 3 starting at block 2 and a portion of length 2 starting at block 8](./assets/indexed-allocation-variable-portions.svg)

File A has index block 14, which holds:

| Start block | Length | Blocks used |
| --- | --- | --- |
| 2 | 3 | 2, 3, 4 |
| 8 | 2 | 8, 9 |

## Comparison

| | Contiguous | Chained | Indexed |
| --- | --- | --- | --- |
| Table entry | Start and length | Start and length (or end) | Index block |
| External fragmentation | Yes | No | **[Added]** No with blocks, some with variable portions |
| Direct access | **[Added]** Fast | **[Added]** Slow, must follow the chain | **[Added]** Fast, through the index |
| Extra space | **[Added]** None | A pointer in every block | An index block per file |
| Size known in advance | Yes | No | No |

## Key facts

- Contiguous allocation has external fragmentation. Chained allocation does not.
- Chained allocation suits sequential access, not direct access.
- Indexed allocation uses $n + 1$ blocks for a file of $n$ blocks.

## Commonly confused

- **Nearest fit and next fit:** nearest fit picks the group closest to the previous allocation. Next fit, used for main memory, picks the first suitable block after it.

## Prerequisites

- [Record Blocking](./record-blocking.md)
