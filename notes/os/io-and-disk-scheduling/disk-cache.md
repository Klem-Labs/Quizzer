---
title: Disk Cache
subject: os
topic: io-and-disk-scheduling
source: operating systems.pdf
source_pages: [86]
printed_pages: ["7.87"]
status: in_review
---

# Disk Cache

1. A **disk cache** is a buffer in main memory for disk sectors.
2. The cache contains a copy of some of the sectors on the disk.

## Replacement policy

When a new sector is brought into a full cache, one of the existing blocks must be replaced. Two policies are:

- **LRU** (least recently used)
- **LFU** (least frequently used)

But these two replacement policies can lead to poor performance, so a new technique, **frequency-based replacement**, is proposed.

> **[Added]** LRU ignores how often a block is used. LFU can be misled when a block is used many times in a short burst and then never again, because its count stays high.

## Frequency-based replacement

### Two sections

![A stack from MRU to LRU with a new section and an old section; a re-reference in the new section leaves the count unchanged, one in the old section adds 1, and a missed block enters at the top with count 1](./assets/frequency-based-replacement.svg)

The blocks are logically organized in a stack, where the top part of the stack is the new section.

- On a cache hit, the referenced block is moved to the top of the stack.
- If the block was already in the new section, its reference count is not incremented; otherwise it is incremented by 1.
- On a miss, the new block is brought in at the top with a count of 1.

> **[Added]** On a miss, the block with the smallest count in the old section is replaced. If there is a tie, the least recently used of them is chosen. The source calls this version "FIFO".

### Three sections

![A stack from MRU to LRU divided into new, middle and old sections](./assets/three-section-replacement.svg)

In another technique, we divide the stack into three sections: new, middle and old. Here only blocks in the old section are eligible for replacement.

> **[Added]** The middle section gives a fairly frequently used block time to build up its count before it can be replaced.

## Key facts

- A disk cache is in main memory, not on the disk.
- Counts do not rise for repeated references in the new section, so short bursts have little effect.
- A new block starts with a count of 1.

## Commonly confused

- **LRU and LFU:** LRU replaces the block unused for the longest time. LFU replaces the block with the fewest references.

## Prerequisites

- [Disk Performance Parameters](./disk-performance.md)
- [Page Replacement Algorithms](../virtual-memory/page-replacement.md)
