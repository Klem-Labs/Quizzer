---
title: Page Table Structures
subject: os
topic: virtual-memory
source: operating systems.pdf
source_pages: [60, 61]
printed_pages: ["7.61", "7.62"]
status: in_review
---

# Page Table Structures

## Address translation

1. To read a word from memory, translate the virtual (logical) address, consisting of page number and offset, into a physical address, consisting of frame number and offset, using a page table.
2. The page table must be stored in main memory to be accessed.

![The page number is added to the page table pointer register to find the page table entry, whose frame number is combined with the offset to address main memory](./assets/address-translation-in-paging.svg)

> **[Corrected]** The figure labels the physical address "Page # | offset". It should be "Frame # | offset".

1. The amount of memory used by the page tables could be high.
2. To overcome this problem, most virtual memory schemes store page tables in virtual memory rather than real memory. That is, page tables are subject to paging just as other pages are.
3. When a process is running, at least a part of its page table must be in main memory, including the page table entry of the currently executing page.
4. Some processors make use of a two-level scheme to organize large page tables.

## Hierarchical page table

1. If the page table size is large, then use a hierarchical page table.
2. The page table is broken up into multiple smaller page tables.

![An outer page table points to pages of the page table, whose entries point to frames in memory](./assets/hierarchical-page-table.svg)

### Example: 32-bit address with 1K pages

A logical address space (on a 32-bit machine with 1K page size) is divided into a page number consisting of 22 bits and a page offset consisting of 10 bits. As the page table is itself paged, the page number is further divided into a 12-bit page number and a 10-bit page offset.

| Field | $P_1$ | $P_2$ | $D$ |
| --- | --- | --- | --- |
| Bits | 12 | 10 | 10 |
| Meaning | Index into the outer page table | Displacement within the page of the inner page table | Page offset |

> **[Corrected]** The source describes $P_2$ as the displacement within the page of the **outer** page table. It is the displacement within the page of the inner page table that $P_1$ selects.

![P1 indexes the outer page table, P2 indexes the selected page of the page table, and D is the offset within the frame](./assets/two-level-address-translation.svg)

**Drawback:** Page table size is proportional to that of the virtual address space.

> **[Added]** Without a TLB, a two-level scheme needs three memory accesses for each reference: outer table, inner table, then the data.

## Inverted page table

1. The page number portion of a virtual address is mapped into a hash value, using a simple hash function.
2. The hash value is a pointer to the inverted page table, which contains the page table entries.
3. There is one entry in the inverted page table for each **real memory page frame** rather than one per virtual page.
4. Thus, a fixed proportion of real memory is required for the tables.
5. More than one virtual address may map into the same hash table entry, so a chaining technique is used for managing the overflow.
6. The page table's structure is called **inverted** because it indexes page table entries by frame number rather than by virtual page number.

> **[Corrected]** The source's point 5 begins "One virtual address may map". Overflow happens because **more than one** can map to the same entry.

![The page number is hashed to an entry in the inverted page table, which stores page number, process ID, control bits and a chain pointer; the matching entry's index is the frame number](./assets/inverted-page-table.svg)

Each entry holds the page number, process ID, control bits and a chain pointer. The table has $2^M$ entries, numbered 0 to $2^M - 1$.

## Comparison

| | Single-level | Hierarchical | Inverted |
| --- | --- | --- | --- |
| Entries | One per virtual page | One per virtual page, split over many tables | One per physical frame |
| Number of tables | One per process | Many per process | **[Added]** One for the whole system |
| Grows with | Virtual address space | Virtual address space | Physical memory |

## Key facts

- Page table size = number of entries × entry size.
- An inverted page table has one entry per frame, whatever the number of processes.
- An inverted page table needs the process ID in each entry.

## Commonly confused

- **[Added] What a hierarchical table saves:** it does not reduce the number of possible entries. It saves memory because inner tables for unused regions need not exist, and others can be paged out.

## Prerequisites

- [Virtual Memory and Demand Paging](./demand-paging.md)
