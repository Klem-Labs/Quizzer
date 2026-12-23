---
title: Page Replacement Algorithms
subject: os
topic: virtual-memory
source: operating systems.pdf
source_pages: [63, 64, 65, 66]
printed_pages: ["7.64", "7.65", "7.66", "7.67"]
status: in_review
---

# Page Replacement Algorithms

## Replacement policy

This deals with the selection of a page in main memory to be replaced when a new page must be brought in. We have to consider the following:

1. How many page frames are to be allocated to each active process.
2. Whether the set of pages to be considered for replacement should be limited to those of the process that caused the page fault or encompass all the page frames in main memory.
3. Among the set of pages considered, which particular page should be selected for replacement.

Some of the replacement algorithms are FIFO, optimal, LRU and clock. In the tables below, **F** indicates a page fault and **H** indicates that the page is already in memory.

## FIFO (first-in-first-out)

1. Replace the page that is the oldest of all the pages in main memory.
2. It focuses on the length of time a page has been in memory rather than how much the page is being used.

**Example:** Reference string 0 1 2 3 0 1 2 3 0 1 2 3 1 with three frames.

| Reference | 0 | 1 | 2 | 3 | 0 | 1 | 2 | 3 | 0 | 1 | 2 | 3 | 1 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Frame 1 | 0 | 0 | 0 | 3 | 3 | 3 | 2 | 2 | 2 | 1 | 1 | 1 | 1 |
| Frame 2 | | 1 | 1 | 1 | 0 | 0 | 0 | 3 | 3 | 3 | 2 | 2 | 2 |
| Frame 3 | | | 2 | 2 | 2 | 1 | 1 | 1 | 0 | 0 | 0 | 3 | 3 |
| Result | F | F | F | F | F | F | F | F | F | F | F | F | H |

The number of page faults = 12.

$$\text{Page fault rate} = \frac{\text{Number of page faults}}{\text{Number of references in the reference string}} = \frac{12}{13} = 0.923 = 92.3\%$$

In general, the more frames there are, the fewer page faults.

> **[Corrected]** The source's denominator is "number of bits in reference string". It is the number of references.

## Belady's anomaly

Consider the reference string 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5 under FIFO.

With **four frames**, the number of page faults = 10:

| Reference | 1 | 2 | 3 | 4 | 1 | 2 | 5 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Frame 1 | 1 | 1 | 1 | 1 | 1 | 1 | 5 | 5 | 5 | 5 | 4 | 4 |
| Frame 2 | | 2 | 2 | 2 | 2 | 2 | 2 | 1 | 1 | 1 | 1 | 5 |
| Frame 3 | | | 3 | 3 | 3 | 3 | 3 | 3 | 2 | 2 | 2 | 2 |
| Frame 4 | | | | 4 | 4 | 4 | 4 | 4 | 4 | 3 | 3 | 3 |
| Result | F | F | F | F | H | H | F | F | F | F | F | F |

With **three frames**, the number of page faults = 9:

| Reference | 1 | 2 | 3 | 4 | 1 | 2 | 5 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Frame 1 | 1 | 1 | 1 | 4 | 4 | 4 | 5 | 5 | 5 | 5 | 5 | 5 |
| Frame 2 | | 2 | 2 | 2 | 1 | 1 | 1 | 1 | 1 | 3 | 3 | 3 |
| Frame 3 | | | 3 | 3 | 3 | 2 | 2 | 2 | 2 | 2 | 4 | 4 |
| Result | F | F | F | F | F | F | F | H | H | F | F | H |

Here, as the number of frames increases, the number of page faults also increases. This is known as **Belady's anomaly**.

> **[Added]** LRU and optimal never show Belady's anomaly, because they are stack algorithms: the pages held with $n$ frames are always a subset of those held with $n + 1$ frames.

## Optimal page replacement

Replace the page that will not be used for the longest period of time.

**Example:** Reference string 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5 with four frames.

| Reference | 1 | 2 | 3 | 4 | 1 | 2 | 5 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Frame 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 4 | 4 |
| Frame 2 | | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| Frame 3 | | | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| Frame 4 | | | | 4 | 4 | 4 | 5 | 5 | 5 | 5 | 5 | 5 |
| Result | F | F | F | F | H | H | F | H | H | H | F | H |

Number of page faults = 6.

**Disadvantage:** It requires future knowledge of the reference string, so it is used for comparison studies.

## LRU (least recently used)

1. Replace the page that has not been used for the longest period of time.
2. It looks backward in time rather than forward.
3. It associates with each page the time of that page's last use.

**Example:** Reference string 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5 with four frames.

| Reference | 1 | 2 | 3 | 4 | 1 | 2 | 5 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Frame 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 5 |
| Frame 2 | | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| Frame 3 | | | 3 | 3 | 3 | 3 | 5 | 5 | 5 | 5 | 4 | 4 |
| Frame 4 | | | | 4 | 4 | 4 | 4 | 4 | 4 | 3 | 3 | 3 |
| Result | F | F | F | F | H | H | F | H | H | F | F | F |

Number of page faults = 8 (fewer than FIFO).

> **[Corrected]** The source's diagram for this example has wrong F/H labels and wrong page numbers under several columns. Its frame contents and total of 8 are correct. This table was recomputed.

### Implementing LRU

LRU is a good page replacement policy, but the problem is how to determine the order in which frames were last used. There are two approaches:

1. **Counters:** Every page table entry has a counter. Whenever a page is referenced, the clock value is copied into the counter. If a page has to be replaced, the counters are searched and the page with the oldest time is replaced.
2. **Stack:** Keep a stack of page numbers in a doubly linked list. Whenever a page is referenced, it is moved to the top of the stack. So the top of the stack contains the most recently referenced page, and the bottom contains the least recently used one.

## Clock replacement

1. The simplest form of clock policy requires the association of an additional bit with each frame, referred to as the **use bit**.
2. When a page is first loaded into a frame in memory, the use bit for that frame is set to 1.
3. Whenever the page is subsequently referenced, its use bit is set to 1.
4. The set of frames that are candidates for replacement is considered to be a circular buffer, with which a pointer is associated.
5. When a page is replaced, the pointer is set to indicate the next frame in the buffer after the one just updated.
6. When it comes time to replace a page, the OS scans the buffer to find a frame with a use bit set to 0.
7. Each time it encounters a frame with a use bit of 1, it resets that bit to 0 and continues on.
8. If any of the frames in the buffer have a use bit of 0 at the beginning of this process, the first such frame encountered is chosen for replacement.
9. If all of the frames have a use bit of 1, then the pointer will make one complete cycle through the buffer, setting all the use bits to 0, and stop at its original position, replacing the page in that frame.

**Example:** Reference string 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5 with three frames. An asterisk means that the use bit is 1.

| Reference | 1 | 2 | 3 | 4 | 1 | 2 | 5 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Frame 1 | 1\* | 1\* | 1\* | 4\* | 4\* | 4\* | 5\* | 5\* | 5\* | 5 | 5 | 5\* |
| Frame 2 | | 2\* | 2\* | 2 | 1\* | 1\* | 1 | 1\* | 1\* | 3\* | 3\* | 3\* |
| Frame 3 | | | 3\* | 3 | 3 | 2\* | 2 | 2 | 2\* | 2 | 4\* | 4\* |
| Result | F | F | F | F | F | F | F | H | H | F | F | H |

Number of misses = 9.

> **[Corrected]** The source marks the last reference to 5 as a fault, although 5 is already in memory and its own total of 9 counts it as a hit. It also leaves some use bits at 1 that the scan should have reset. This table was recomputed.

The clock algorithm comes close to LRU in performance.

## Frame locking

Some of the frames in main memory may be locked. When a frame is locked, the page currently stored in that frame may not be replaced.

## Page buffering

To improve performance, a replaced page is not lost but rather is assigned to one of two lists:

1. The **free page list**, if the page has not been modified.
2. The **modified page list**, if it has been modified.

## Cleaning policy

It determines when a modified page should be written out to secondary memory. There are two approaches:

1. **Demand cleaning:** A page is written out to secondary memory only when it has been selected for replacement.
2. **Pre-cleaning:** This policy writes modified pages before their page frames are needed, so that pages can be written out in batches.

## Comparison

| Algorithm | Replaces | Faults for 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5 |
| --- | --- | --- |
| FIFO | Page loaded earliest | 9 with 3 frames, 10 with 4 frames |
| Optimal | Page used furthest in the future | 6 with 4 frames |
| LRU | Page unused for the longest time | 8 with 4 frames |
| Clock | First frame found with use bit 0 | 9 with 3 frames |

## Key facts

- Belady's anomaly: under FIFO, more frames can give more page faults.
- Optimal gives the fewest faults but cannot be implemented in practice.
- LRU can be implemented with counters or a stack.
- A clock scan resets use bits from 1 to 0 as it passes them.

## Commonly confused

- **FIFO and LRU:** FIFO looks at when a page was loaded. LRU looks at when it was last used.
- **LRU and optimal:** LRU looks backward. Optimal looks forward.

## Prerequisites

- [Virtual Memory and Demand Paging](./demand-paging.md)
