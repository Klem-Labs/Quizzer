---
title: Paging
subject: os
topic: memory-management
source: operating systems.pdf
source_pages: [57, 58]
printed_pages: ["7.58", "7.59"]
status: in_review
---

# Paging

Paging is a non-contiguous storage allocation method.

In simple paging, the main memory is divided into a number of equal-size **frames**. Each process is divided into a number of equal-size **pages** of the same length as frames. A process is loaded by loading all of its pages into available, not necessarily contiguous, frames.

> **[Corrected]** The source says "Each process is divided into a number of equal-size frames". The chunks of a process are pages. Frames are the chunks of main memory.

## Example: loading and swapping

At a point in time, some of the frames in memory are in use and some are free. A list of free frames is maintained by the OS.

Consider four processes: P with 4 pages, Q with 3 pages, R with 4 pages and S with 5 pages. Let the main memory consist of 15 frames.

| Frame | Load P | Load Q | Load R | Swap out Q | Load S |
| --- | --- | --- | --- | --- | --- |
| 0 | P.0 | P.0 | P.0 | P.0 | P.0 |
| 1 | P.1 | P.1 | P.1 | P.1 | P.1 |
| 2 | P.2 | P.2 | P.2 | P.2 | P.2 |
| 3 | P.3 | P.3 | P.3 | P.3 | P.3 |
| 4 | | Q.0 | Q.0 | | S.0 |
| 5 | | Q.1 | Q.1 | | S.1 |
| 6 | | Q.2 | Q.2 | | S.2 |
| 7 | | | R.0 | R.0 | R.0 |
| 8 | | | R.1 | R.1 | R.1 |
| 9 | | | R.2 | R.2 | R.2 |
| 10 | | | R.3 | R.3 | R.3 |
| 11 | | | | | S.3 |
| 12 | | | | | S.4 |
| 13 | | | | | |
| 14 | | | | | |

Process S is loaded into frames that are not contiguous.

## Page table

1. The OS maintains a **page table** for each process.
2. The page table shows the frame location for each page of the process.
3. Within a program, each logical address consists of a page number and an offset within the page.
4. A logical address is the location of a word relative to the beginning of the program; the processor translates that into a physical address.
5. For this, the processor must know:
   - Logical address: consists of page number and offset.
   - Page table: used to produce the physical address (frame number, offset).

In the previous example, the final page tables will be:

| Page | Process P | Process Q | Process R | Process S |
| --- | --- | --- | --- | --- |
| 0 | 0 | – | 7 | 4 |
| 1 | 1 | – | 8 | 5 |
| 2 | 2 | – | 9 | 6 |
| 3 | 3 | | 10 | 11 |
| 4 | | | | 12 |

Free frame list: 13, 14.

## Address mapping in paging

![The CPU's logical address is split into page number P and offset D; the page map table gives frame F, which is joined to D to form the physical address](./assets/address-mapping-in-paging.svg)

In the figure, LA is the logical address, PA is the physical address, PMT is the page map table and MMU is the memory management unit.

### Steps for address translation

1. Extract the page number from the logical address.
2. Use the page number as an index into the process page table to find the frame number.
3. The physical address is constructed by appending the offset to the frame number.

## Worked example

Let a 16-bit address be used by the processor and the page size be 1 KB.

$$\text{Number of pages} = \frac{2^{16}}{2^{10}} = 2^6$$

So the page number takes 6 bits and the offset takes 10 bits.

> **[Corrected]** The source calls this the "number of pages in main memory". It is the number of pages in the logical address space.

For the relative address 1502 = `0000010111011110`:

- Page number = `000001` = 1
- Offset = `0111011110` = 478

That is, the location is at offset 478 on page 1. Let page 1 be present in frame 6 (`000110`). Then the physical address will be `0001100111011110`.

![The 6-bit page number 000001 indexes the page table to give frame 000110, which is joined with the 10-bit offset to form the 16-bit physical address](./assets/paging-example.svg)

> **[Added]** In decimal, the physical address is 6 × 1024 + 478 = 6622.

## Advantage

There is no external fragmentation.

## Disadvantage

There is a small amount of internal fragmentation.

> **[Added]** Only the last page of a process can be partly empty, so the average waste is about half a page per process.

## Key facts

- Pages and frames are the same size.
- The offset is unchanged by translation. Only the page number is replaced by a frame number.
- With page size $2^n$, the offset takes $n$ bits.

## Commonly confused

- **Page and frame:** a page is part of a process. A frame is part of main memory.

## Prerequisites

- [Address Binding and Logical Addresses](./address-binding.md)
- [Fixed and Dynamic Partitioning](./fixed-and-dynamic-partitioning.md)
