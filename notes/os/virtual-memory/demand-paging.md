---
title: Virtual Memory and Demand Paging
subject: os
topic: virtual-memory
source: operating systems.pdf
source_pages: [59, 60, 61, 62, 63, 64]
printed_pages: ["7.60", "7.61", "7.62", "7.63", "7.64", "7.65"]
status: in_review
---

# Virtual Memory and Demand Paging

## Virtual memory

**Virtual memory** is a storage allocation scheme in which secondary memory can be addressed as though it were part of main memory.

1. With virtual memory, it is not necessary that all of the pages or all of the segments of a process be in main memory during execution.
2. When it is time to bring a new process into memory, the OS begins by bringing in only one or a few pages, to include the initial program page and the initial data page to which those instructions refer.
3. The portion of a process that is actually in main memory at any time is defined to be the **resident set** of the process.
4. If the processor encounters a logical address that is not in main memory, it generates an interrupt indicating a memory access fault.
5. Then the OS brings the required page to the main memory.

> **[Corrected]** The source attributes point 1 to "simple paging/segmentation". Those schemes load all pages or segments of a process. Not needing them all in memory is what virtual memory adds.

With virtual memory:

- More processes may be maintained in main memory.
- A process may be larger than all of main memory and still be executed.

The **principle of locality** suggests that a virtual memory scheme may work.

> **[Added]** Principle of locality: program and data references within a process tend to cluster, so only a few pages are needed over any short period.

Virtual memory will be practical and effective if:

- There is hardware support for paging/segmentation.
- The OS includes software for managing the movement of pages/segments.

## Paging with virtual memory

1. The main difference between simple paging and virtual memory paging is that in virtual memory paging, not all pages of a process need to be in main memory frames for the process to run. Pages may be read in as needed.
2. A page table is also needed for a virtual memory scheme based on paging. It is typical to associate a unique page table with each process.
3. The virtual address and page table entry are:

![A virtual address has a page number and offset; a page table entry has a present bit P, a modified bit M, other control bits and a frame number](./assets/page-table-entry.svg)

- **P, present bit:** This bit specifies whether that particular page is present in main memory or not.
- **M, modified bit:** This bit indicates whether the contents of the corresponding page have been altered since the page was last loaded into main memory.

## Page fault

Whenever a processor needs a particular page and that page is not available in main memory, this situation is said to be a **page fault**.

When a page fault occurs, page replacement will be done. **Page replacement** means selecting a victim page in main memory and replacing that page with the required page from the backing store (disk).

> **[Corrected]** Replacement is needed only when no frame is free. If there is a free frame, the page is simply loaded into it.

### Worked example: impact of page fault rate on EMAT

> **[Added]** With page fault rate $p$, memory access time $m_a = 200$ ns, and page fault service time $s = 8\text{ ms} = 8{,}000{,}000$ ns:
>
> $$\text{EMAT} = (1 - p) \times m_a + p \times s$$

| Page fault rate ($p$) | Calculation (ns) | EMAT | Slowdown vs no faults |
| --- | --- | --- | --- |
| $0$ | $1 \times 200 + 0$ | 200 ns (0.200 µs) | 1.00× |
| $0.001$ (1 in 1,000) | $0.999 \times 200 + 0.001 \times 8{,}000{,}000$ | 8,199.8 ns (8.200 µs) | 41.00× |
| $0.01$ (1 in 100) | $0.99 \times 200 + 0.01 \times 8{,}000{,}000$ | 80,198 ns (80.198 µs) | 400.99× |

Even a **0.1%** page fault rate slows effective memory access by **41×**, because disk access is tens of thousands of times slower than RAM.

## OS software policies for virtual memory

| Policy | Options |
| --- | --- |
| Fetch policy | Demand, prepaging |
| Placement policy | |
| Replacement policy | Optimal, LRU, FIFO, clock |
| Resident set management | Size: fixed or variable. Replacement scope: local or global |
| Cleaning policy | Demand, pre-cleaning |
| Load control | Degree of multiprogramming |

### Fetch policy

It determines when a page should be brought into main memory.

1. **Demand paging:** A page is brought into main memory only when a reference is made to a location on that page.
2. **Prepaging:** It is a technique that reduces the large number of page faults at process start up.
   - All or some of the pages a process will need are brought in before they are referenced.
   - If prepaged pages are unused, I/O and memory would be wasted.
   - Assume $s$ pages are prepaged and a fraction $\alpha$ of them are used. The question is whether the cost of the $s \times \alpha$ saved page faults is greater or less than the cost of prepaging $s \times (1 - \alpha)$ unnecessary pages. If $\alpha$ is near zero, prepaging loses.

### Placement policy

1. Determines where in real memory a process piece is to reside.
2. In a pure segmentation system, policies like best fit, first fit, etc., are used.
3. For a system that uses either pure paging or paging combined with segmentation, placement is usually irrelevant.

## Page size

The factors to be considered for page size are:

1. If the page size is smaller, internal fragmentation is less. But it results in larger page tables. For large programs, the page fault rate increases.
2. Rotational secondary devices favour a larger page size for more efficient block transfer.

> **[Added]** On the last part of point 1: large page tables may themselves be partly in virtual memory, so one reference can cause two faults, first for the page table and then for the page.

![Page fault rate starts low for very small pages, rises as page size grows, then falls to near zero as page size approaches the size P of the entire process](./assets/page-size-and-fault-rate.svg)

Here P is the size of the entire process.

The page fault rate is also determined by the number of frames allocated to a process:

![Page fault rate falls steeply as more frames are allocated, passing the working set size W and reaching near zero at N, the total number of pages](./assets/frames-and-fault-rate.svg)

Here W is the working set size and N is the total number of pages in the process.

The design issue of page size is related to the size of physical main memory and program size.

## Advantages of virtual memory paging

1. No external fragmentation.
2. Higher degree of multiprogramming.
3. Large virtual address space.

## Disadvantage

Overhead of complex memory management.

## Key facts

- The resident set is the part of a process in main memory.
- Demand paging loads a page only when it is referenced.
- The present bit shows whether a page is in memory. The modified bit shows whether it must be written back.

## Commonly confused

- **[Added] Page fault and invalid address:** a page fault concerns a valid page that is not in memory, and the process continues after it is loaded. An invalid address is an error.
- **Resident set and working set:** the resident set is what is in memory. The working set is what the process has recently used.

## Prerequisites

- [Paging](../memory-management/paging.md)
- [Segmentation](../memory-management/segmentation.md)
