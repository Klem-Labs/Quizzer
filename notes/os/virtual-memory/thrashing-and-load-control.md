---
title: Thrashing and Load Control
subject: os
topic: virtual-memory
source: operating systems.pdf
source_pages: [59, 66, 67]
printed_pages: ["7.60", "7.67", "7.68"]
status: in_review
---

# Thrashing and Load Control

## Thrashing

When the OS brings one page in, it must throw another out. If it throws out a page just before it is used, then it will just have to go get that page again almost immediately. Too much of this leads to a condition known as **thrashing**.

If the system spends most of its time in swapping rather than executing instructions, then that situation is thrashing.

## Cause of thrashing

1. The OS monitors CPU utilization. If the utilization is too low, it increases the degree of multiprogramming by introducing a new process to the system.
2. A global page replacement algorithm is used, which replaces pages with no regard to the process to which they belong.
3. A process enters a new phase in its execution and needs more frames. It starts faulting and taking frames away from other processes.
4. These processes need those pages, however, and so they also fault, taking frames from other processes.
5. These faulting processes must use the paging device to swap pages in and out. As they queue up for the paging device, the ready queue empties.
6. As processes wait for the paging device, CPU utilization decreases.
7. The CPU scheduler sees the decreasing CPU utilization, so it increases the degree of multiprogramming.
8. The new process tries to get started by taking frames from running processes, causing more page faults and a longer queue for the paging device. As a result, CPU utilization drops even further, and the CPU scheduler tries to increase the degree of multiprogramming even more.

Thrashing occurs, and the system throughput plunges. The page fault rate increases tremendously. Effective memory access time increases. No work is getting done, because the processes are spending all their time in paging.

![CPU utilization rises with the degree of multiprogramming to a maximum, then falls sharply once thrashing begins](./assets/thrashing.svg)

## Load control

It is concerned with determining the number of processes that will be resident in main memory, which is referred to as the **multiprogramming level**.

- If too few processes are resident at any one time, it leads to swapping.
- If too many processes are present, thrashing will occur.

> **[Added]** With too few resident processes, all of them may be blocked at once, so time is spent swapping other processes in.

## Preventing thrashing

> **[Added]** The source does not list remedies. Common ones are:
>
> - Use local replacement, so that one process cannot take frames from others.
> - Use the working set strategy, and suspend a process if the total of all working sets exceeds the available frames.
> - Use page fault frequency to add or remove frames.
> - Reduce the degree of multiprogramming.

## Key facts

- Thrashing means more time is spent paging than executing.
- During thrashing, CPU utilization falls while the paging device is busy.
- Raising the degree of multiprogramming during thrashing makes it worse.

## Commonly confused

- **Low CPU utilization:** it can mean too few processes or thrashing. **[Added]** High paging disk activity indicates thrashing.

## Prerequisites

- [Page Replacement Algorithms](./page-replacement.md)
- [Resident Set Management and the Working Set](./resident-set-and-working-set.md)
