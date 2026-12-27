---
title: Fixed and Dynamic Partitioning
subject: os
topic: memory-management
source: operating systems.pdf
source_pages: [54, 55, 56]
printed_pages: ["7.55", "7.56", "7.57"]
status: in_review
---

# Fixed and Dynamic Partitioning

## Memory mapping techniques

The principal operation of memory management is to bring processes into main memory for execution by the processor. The techniques are:

1. Fixed partitioning
2. Dynamic partitioning
3. Simple paging
4. Simple segmentation
5. Virtual memory paging
6. Virtual memory segmentation

![Memory allocation is contiguous (fixed or variable partitions) or non-contiguous (paging or segmentation)](./assets/memory-allocation-types.svg)

In **contiguous storage allocation**, a memory resident program occupies a single contiguous block of memory. This note covers its two forms.

## Fixed (static) partitioning

The main memory is divided into a number of static partitions at system generation time. A process may be loaded into a partition of equal or greater size.

### Partition size

![Equal-size partitions of 4M each beside unequal partitions of 1M, 2M, 3M and 4M, with the OS taking 4M in both](./assets/fixed-partitions.svg)

**Equal-size partitions:** Any process whose size is less than or equal to the partition size can be loaded into any available partition. Two problems with this technique are:

1. A program may be too big to fit into a partition. Use overlaying to solve this problem.
2. Main memory utilization is extremely inefficient, as there is a possibility of internal fragmentation.

In **internal fragmentation**, there is space wasted inside a partition because the block of data loaded is smaller than the partition.

**Unequal-size partitions:** Both the problems with equal-size partitions can be lessened by using unequal-size partitions.

### Placement with fixed partitions

With equal-size partitions, the placement of processes in memory is trivial. As all partitions are of equal size, it doesn't matter which partition is used.

With unequal-size partitions, there are two possible ways to assign processes to partitions:

1. **One queue per partition.** Assign each process to the smallest partition within which it will fit.

   ![New processes are placed in one of several queues, one for each partition](./assets/one-queue-per-partition.svg)

   - Minimizes internal fragmentation.
   - Possibility of unused partitions.

2. **A single queue for all processes.**

   ![New processes join a single queue that feeds all partitions](./assets/single-partition-queue.svg)

   - When it is time to load a process into main memory, the smallest available partition that will hold the process is selected.

### Advantages of fixed partitioning

1. Simple to implement.
2. Little OS overhead.

### Disadvantages of fixed partitioning

1. Inefficient use of memory due to internal fragmentation.
2. Maximum number of active processes is fixed.

## Dynamic partitioning

With dynamic partitioning, the partitions are of variable length and number. When a process is brought into main memory, it is allocated exactly as much memory as it requires and no more.

**Example:**

![Memory with an 8M OS and 56M free; P1 takes 20M leaving 36M; P2 takes 25M leaving 11M; P1 is then removed and P3 takes 10M of its space](./assets/dynamic-partitioning.svg)

| Step | Action | Free memory |
| --- | --- | --- |
| 1 | OS uses 8M | 56M |
| 2 | Allocate P1 (20M) | 36M |
| 3 | Allocate P2 (25M) | 11M |
| 4 | Deallocate P1, allocate P3 (10M) in its place | A 10M hole and the 11M hole |

- This method starts out well, but eventually it leads to a situation in which there are a lot of small holes in memory.
- As time goes on, memory becomes more and more fragmented and memory utilization declines. This phenomenon is referred to as **external fragmentation**. It indicates that the memory that is external to all partitions becomes increasingly fragmented.

### Compaction

**Compaction** is a technique by which the resident programs are relocated in such a way that the small chunks of free memory are made contiguous to each other and clubbed together into a single free partition that may be big enough to accommodate more programs.

![Before compaction, holes of 30K, 20K and 50K lie between P1, P2 and P3; after compaction the processes are adjacent and one 100K hole remains](./assets/compaction.svg)

In the example, the holes of 30K, 20K and 50K become a single 100K hole. Compaction involves dynamic relocation of a program.

### Placement algorithms

Memory compaction is a time-consuming process, and hence the OS uses placement algorithms. The common strategies to allocate free partitions to new processes are:

1. **First fit:** Allocate the first free partition large enough to accommodate the process. It executes faster.
2. **Best fit:** Allocate the smallest free partition that meets the requirement of the process. It achieves higher utilization of memory by searching for the smallest free partition.
3. **Worst fit:** Allocate the largest available partition to the newly entered process in the system.
4. **Next fit:** Like first fit, but start from the current location in the list.

> **[Corrected]** The claim that best fit achieves higher utilization is not generally true. Best fit leaves very small holes that are hard to use, so memory may need compaction more often. First fit is usually the fastest and often performs best overall.

**Example:** Consider a memory configuration after a number of placement and swapping-out operations. The last block that was used was a 22 MB block from which a 14 MB partition was created. Now 16 MB is requested.

![Memory before and after a 16 MB request, showing where first fit, best fit and next fit would allocate](./assets/placement-algorithms.svg)

The free blocks, in order, are 8M, 12M, 22M, 18M, 8M (just after the last allocated block), 6M, 14M and 36M.

| Algorithm | Block chosen | Left over |
| --- | --- | --- |
| First fit | 22M | 6M |
| Best fit | 18M | 2M |
| Next fit | 36M | 20M |

> **[Added]** Worst fit would also choose the 36M block here. The figure's label "14 K" should read 14 M.

**Multi-request comparison (First fit vs Best fit vs Worst fit):**

> **[Added]** Given free partitions `[100, 500, 200, 300, 600]` KB and sequential process requests `212 KB, 417 KB, 112 KB, 426 KB`:

| Request | First fit | Best fit | Worst fit |
| --- | --- | --- | --- |
| 212 KB | 500 KB (leaves 288 KB) | 300 KB (leaves 88 KB) | 600 KB (leaves 388 KB) |
| 417 KB | 600 KB (leaves 183 KB) | 500 KB (leaves 83 KB) | 500 KB (leaves 83 KB) |
| 112 KB | 288 KB (leaves 176 KB) | 200 KB (leaves 88 KB) | 388 KB (leaves 276 KB) |
| 426 KB | **Must wait** (max hole 300 KB) | 600 KB (leaves 174 KB) | **Must wait** (max hole 300 KB) |

Even though total remaining free memory before the 426 KB request is **959 KB** (100 + 500 + 200 + 300 + 600 − 212 − 417 − 112), both First fit and Worst fit fail due to **external fragmentation** — no single hole is large enough. Best fit succeeds here, though on other request sequences it can fragment memory into many unusable tiny holes.

### Advantages of dynamic partitioning

1. Memory utilization is generally better, as partitions are created dynamically.
2. No internal fragmentation, as partitions are changed dynamically.

The process of merging adjacent holes to form a single larger hole is called **coalescing**.

### Disadvantages of dynamic partitioning

1. Lots of OS space, time and complex memory management algorithms are required.
2. Compaction time is very high.

## Comparison

| | Fixed partitioning | Dynamic partitioning |
| --- | --- | --- |
| Partition size | Set at system generation | Exactly what the process needs |
| Fragmentation | Internal | External |
| Number of active processes | Fixed maximum | Varies |
| OS overhead | Little | High |

## Key facts

- Fixed partitioning suffers from internal fragmentation. Dynamic partitioning suffers from external fragmentation.
- Compaction needs dynamic relocation.
- Next fit continues from the last allocation. First fit always starts at the beginning.

## Commonly confused

- **Internal and external fragmentation:** internal waste is inside an allocated partition. External waste is free memory split into pieces that are too small to use.
- **Compaction and coalescing:** compaction moves processes to join separate holes. Coalescing joins holes that are already adjacent, without moving anything.

## Prerequisites

- [Address Binding and Logical Addresses](./address-binding.md)
