---
title: CPU Scheduling Criteria
subject: os
topic: cpu-scheduling
source: operating systems.pdf
source_pages: [41]
printed_pages: ["7.42"]
status: in_review
---

# CPU Scheduling Criteria

The commonly used scheduling criteria can be categorized along two dimensions:

1. User oriented versus system oriented.
2. Performance related versus others.

| | Performance related | Other |
| --- | --- | --- |
| **User oriented** | Turnaround time, response time, deadlines, waiting time | Predictability |
| **System oriented** | Throughput, processor utilization | Fairness, enforcing priorities, balancing resources |

## User-oriented, performance-related criteria

1. **Turnaround time:** It is the time taken to execute a process. It is calculated as the interval from the time of submission of a process to the time of completion.

   Turnaround time = waiting time + execution time + time spent in I/O + time spent to get into memory

2. **Response time:** Amount of time it takes from when a request was submitted until the first response is produced. It should be minimum.
3. **Deadlines:** When process completion deadlines can be specified, the scheduling discipline should subordinate other goals to that of maximizing the percentage of deadlines met.
4. **Waiting time:** It is the amount of time that a process spends in the ready queue, and it should be minimum.

> **[Corrected]** The source defines waiting time as time spent "in ready queue and doing I/O". Time spent doing I/O is not waiting time. The source's own turnaround formula also lists the two separately.

### Formulas for problems

> **[Added]** For problems with no I/O and no delay in getting into memory:
>
> - Turnaround time = completion time − arrival time
> - Waiting time = turnaround time − burst time
> - Response time = time of first getting the CPU − arrival time

## User-oriented, other criteria

**Predictability:** A given job should run in about the same amount of time and at about the same cost regardless of the load on the system.

## System-oriented, performance-related criteria

1. **Throughput:** The scheduling policy should attempt to maximize the number of processes completed per unit of time. This is a measure of how much work is being performed.
2. **Processor (CPU) utilization:** This is the percentage of time that the processor is busy. In a real system, it should range from 40–90%.

## System-oriented, other criteria

1. **Fairness:** No process should suffer from starvation.
2. **Enforcing priorities:** Should favour higher priority processes and use the **aging** technique in order to increase the priority of processes that wait in the system for a long time.
3. **Balancing resources:** Should keep the resources of the system busy.

## Key facts

- Maximize throughput and CPU utilization. Minimize waiting time and response time.
- Turnaround time runs from submission to completion.
- Aging raises the priority of processes that have waited a long time.

## Commonly confused

- **Response time and turnaround time:** response time ends at the first response. Turnaround time ends at completion.
- **[Added] Response time and waiting time:** they are equal under non-pre-emptive scheduling with a single CPU burst. Under pre-emptive scheduling, waiting time also counts later waits in the ready queue.

## Prerequisites

- [CPU Scheduling Basics](./scheduling-basics.md)
