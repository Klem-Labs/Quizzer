---
title: TLB and Effective Memory Access Time
subject: os
topic: virtual-memory
source: operating systems.pdf
source_pages: [61, 65]
printed_pages: ["7.62", "7.66"]
status: in_review
---

# TLB and Effective Memory Access Time

## Translation look-aside buffer (TLB)

1. The straightforward virtual memory scheme would have the effect of doubling the memory access time.
2. To overcome this problem, most virtual memory schemes make use of a special high-speed cache for page table entries, usually called the **TLB**.
3. The TLB contains the page table entries that have been most recently used.

> **[Added]** Access time doubles because each reference needs one memory access for the page table entry and one for the data.

## Paging hardware with TLB

![The page number is looked up in the TLB; on a hit the frame number is used at once, and on a miss it is read from the page table; the frame number and offset form the physical address](./assets/paging-hardware-with-tlb.svg)

1. Given a virtual address, the processor will first examine the TLB. If the desired page table entry is present (**TLB hit**), then the frame number is retrieved and the real address is formed.
2. If there is a **TLB miss**, the processor uses the page number to index the process page table and examine the corresponding page table entry.
3. If the present bit is set, then the page is in main memory and the processor can retrieve the frame number from the page table entry to form the real address.
4. The processor also updates the TLB to include this new page table entry.
5. If the page is not in main memory, then a page fault is issued.
6. Then the OS will load the needed page and update the page table.

## Organization of the TLB

1. Each entry in the TLB must include the page number and the complete page table entry.
2. The TLB may organize its entries by direct mapping or associative mapping.
3. The hardware must also consider the ways in which entries are organized and which entry to replace.

The virtual memory mechanism must interact with the main memory cache system also.

## Effective memory access time (EMAT)

The percentage of times a page number is found in the associative registers (TLB) is called the **hit ratio**. If we fail to find the page number in the associative registers, then we must first access memory for the page table and frame number, and then access the required byte in memory. To find the effective access time, we should weigh each case by its probability.

> **[Added]** As a formula, with TLB hit ratio $h$, TLB access time $c$ and memory access time $m$, for a single-level page table and no page faults:
>
> $$\text{EMAT} = h(c + m) + (1 - h)(c + 2m)$$
>
> For example, with $h = 0.8$, $c = 20$ ns and $m = 100$ ns: EMAT = 0.8 × 120 + 0.2 × 220 = 140 ns.

### Serial vs parallel TLB lookup

> **[Added]** Exam questions use two common models. Let hit ratio $h = 0.90$, TLB lookup time $t = 10$ ns, and main memory access time $m = 100$ ns (single-level page table, no page faults):

| Model | Formula | Calculation | EMAT |
| --- | --- | --- | --- |
| **Serial lookup** (check TLB first, then access RAM) | $h(t + m) + (1 - h)(t + 2m)$ | $0.90(10 + 100) + 0.10(10 + 200)$ | **120 ns** |
| **Parallel lookup** (textbook model where $t$ overlaps memory access) | $h(m) + (1 - h)(2m)$ | $0.90(100) + 0.10(200)$ | **110 ns** |

Without a TLB, every reference takes $2m = 200$ ns.

### EMAT with page faults

$$\text{EMAT} = p \times s + (1 - p) \times m$$

where

- $p$ = page fault rate
- $s$ = page fault service time
- $m$ = main memory access time
- $(1 - p)$ = page hit ratio

## Key facts

- A TLB hit avoids the page table access in memory.
- A TLB miss does not mean a page fault. The page may still be in memory.
- Even a very small page fault rate dominates EMAT, because $s$ is far larger than $m$.

## Commonly confused

- **TLB hit ratio and page hit ratio:** the first is about finding the page table entry in the TLB. The second is about finding the page in main memory.
- **The two EMAT formulas:** use the TLB formula when the question gives a TLB hit ratio, and the page fault formula when it gives a page fault rate.

## Prerequisites

- [Page Table Structures](./page-table-structures.md)
