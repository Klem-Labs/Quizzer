---
title: Virtual Memory Segmentation and Segmentation with Paging
subject: os
topic: virtual-memory
source: operating systems.pdf
source_pages: [62, 63]
printed_pages: ["7.63", "7.64"]
status: in_review
---

# Virtual Memory Segmentation and Segmentation with Paging

## Segmentation with virtual memory

1. Memory consists of multiple segments.
2. Segments are of unequal and dynamic size.
3. It simplifies the handling of growing data structures.
4. It allows programs to be altered and recompiled independently.
5. It lends itself to sharing among processes.
6. It lends itself to protection.
7. A unique segment table is associated with each process.
8. The virtual address and segment table entry are:

![A virtual address has a segment number and offset; a segment table entry has bits P and M, other control bits, length and segment base](./assets/segment-table-entry.svg)

9. Only some of the segments of a process may be in main memory. To identify whether a segment is present in main memory, use the present bit P.
10. To know whether the segment is modified or not, use the M bit.

### Address translation in a segmentation system

![The segment number is added to the segment table pointer to find the entry, whose base is added to offset d to give the main memory address](./assets/segmentation-address-translation.svg)

> **[Corrected]** Labels in this figure are wrong. The virtual address is marked "Page # | Offset = d" but should be "Seg # | Offset = d". The label "Segment table" belongs to the table containing Length and Base. The box "Base + d" is the physical address, and the base comes from that table, not from the segment table pointer.

### Advantages

1. No internal fragmentation.
2. Higher degree of multiprogramming.
3. Large virtual address space.
4. Protection and sharing support.

### Disadvantage

1. Overhead of complex memory management.

> **[Added]** External fragmentation also remains, since segments vary in size.

## Combined paging and segmentation

1. The user's address space is broken up into a number of segments by the programmer.
2. Each segment is, in turn, broken up into a number of fixed-size pages, which are equal in length to a main memory frame.
3. If a segment has length less than that of a page, the segment occupies just one page.
4. The virtual address, segment table entry and page table entry are:

![The virtual address has segment number, page number and offset; the segment table entry has control bits, length and segment base; the page table entry has P, M, other control bits and frame number](./assets/segmentation-with-paging-entries.svg)

> **[Added]** The P and M bits are in the page table entry, not the segment table entry, because it is pages that are loaded and replaced. The segment base here points to the segment's page table.

### Structure of the combined system

![The segment number selects a segment table entry, which locates a page table; the page number selects a page table entry, whose frame number is joined with the offset](./assets/combined-segmentation-and-paging.svg)

1. Segmentation lends itself to the implementation of protection and sharing policies.
2. To achieve sharing, it is possible for a segment to be referenced in the segment tables of more than one process.

## Key facts

- In the combined scheme, a virtual address has three parts: segment number, page number and offset.
- There is one segment table per process and one page table per segment.
- Pages remove external fragmentation, while segments support protection and sharing.

## Commonly confused

- **Segment base in the two schemes:** in pure segmentation it is the address of the segment itself. In the combined scheme it is the address of the segment's page table.

## Prerequisites

- [Segmentation](../memory-management/segmentation.md)
- [Virtual Memory and Demand Paging](./demand-paging.md)
