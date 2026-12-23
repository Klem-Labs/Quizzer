---
title: Segmentation
subject: os
topic: memory-management
source: operating systems.pdf
source_pages: [58, 59]
printed_pages: ["7.59", "7.60"]
status: in_review
---

# Segmentation

Segmentation is a non-contiguous storage allocation method.

1. Each process is divided into a number of **unequal-size segments**.
2. A process is loaded by loading all of its segments into dynamic partitions that need not be contiguous.
3. The logical address using segmentation consists of two parts: a segment number and an offset.
4. The principal inconvenience of segmentation is that the programmer must be aware of the maximum segment size limitation.
5. It makes use of a **segment table** for each process and a list of free blocks of main memory.
6. Each segment table entry has to give the starting address in main memory of the corresponding segment. It also contains the length of the segment.

## Steps for address translation

1. Extract the segment number from the logical address.
2. Use the segment number as an index into the process segment table to find the starting physical address of the segment.
3. Compare the offset to the length of the segment. If the offset is greater than or equal to the length, the address is invalid.
4. The desired physical address is the sum of the starting physical address of the segment plus the offset.

## Hardware support for segmentation

![The CPU issues segment number s and offset d; if d is less than the segment's limit it is added to the base to give the physical address, otherwise a trap for an addressing error occurs](./assets/segmentation-hardware.svg)

## Worked example

Consider the logical address `0001001011110000`. Let the segment number consist of 4 bits.

- Segment number = `0001` = 1
- Offset = `001011110000` = 752

![Segment 1 has base 0010000000100000, which is added to the 12-bit offset to give the physical address 0010001100010000](./assets/segmentation-example.svg)

The base of segment 1 is `0010000000100000`. Adding the offset gives the physical address `0010001100010000`.

> **[Added]** In decimal: 8224 + 752 = 8976.
>
> **[Corrected]** The lengths in the figure's segment table have 13 bits. With a 12-bit offset, a length value should fit in 12 bits. The likely intended values are `001011101110` (750) for segment 0 and `011110011110` (1950) for segment 1. The offset 752 is less than 1950, so the address is valid.

## Advantages

1. No internal fragmentation.
2. Improved memory utilization.
3. Reduced overhead compared to dynamic partitioning.

## Disadvantage

1. External fragmentation.

## Paging and segmentation compared

| | Paging | Segmentation |
| --- | --- | --- |
| Unit size | Fixed | Variable |
| Fragmentation | Small internal | External |
| Table entry holds | Frame number | Base address and length |
| Physical address | Frame number joined with offset | Base plus offset |
| Visible to the programmer | **[Added]** No | Yes |

## Key facts

- A segment table entry holds the base and the length (limit).
- The offset must be less than the length, or a trap occurs.
- The physical address is found by addition, not by joining bits.

## Commonly confused

- **[Added] Offset check:** simple paging needs no length check on the offset, because every offset value fits within a page. Segmentation needs one because segment sizes differ.

## Prerequisites

- [Paging](./paging.md)
