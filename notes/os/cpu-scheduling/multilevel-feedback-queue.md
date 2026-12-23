---
title: Multilevel Queue and Multilevel Feedback Queue Scheduling
subject: os
topic: cpu-scheduling
source: operating systems.pdf
source_pages: [44]
printed_pages: ["7.45"]
status: in_review
---

# Multilevel Queue and Multilevel Feedback Queue Scheduling

> **[Corrected]** The source lists both schemes under the single heading "Multilevel feedback queue scheduling". Its first point describes the multilevel queue, and the rest describe the feedback queue. They are separated here.

## Multilevel queue scheduling

In the multilevel queue scheduling algorithm, processes are permanently assigned to a queue on entry to the system. Processes cannot move between queues.

## Multilevel feedback queue scheduling

1. Processes can move between queues. If a process uses too much CPU time, it will be moved to a lower priority queue.
2. I/O-bound and interactive processes are put into a higher priority queue.
3. A process that waits too long in a lower priority queue may be moved to a higher priority queue. This form of aging prevents starvation.

### Parameters

In general, a multilevel feedback queue scheduler is defined by the following parameters:

1. The number of queues.
2. The scheduling algorithm for each queue.
3. The method used to determine when to upgrade a process to a higher priority queue.
4. The method used to determine when to demote a process to a lower priority queue.
5. The method used to determine which queue a process will enter when the process needs service.

### Properties

1. Pre-emptive at time quantum.
2. Throughput is not that much emphasized.
3. Response time is not that much emphasized.
4. High overhead.
5. Favours I/O-bound processes.
6. Starvation is possible.

> **[Added]** The source says both that aging prevents starvation and that starvation is possible. Both hold: starvation is possible in a feedback queue without aging, and aging prevents it.

## Key facts

- Multilevel queue: the queue assignment is permanent.
- Multilevel feedback queue: processes move down for using too much CPU time and may move up after waiting too long.
- Five parameters define a multilevel feedback queue scheduler.

## Commonly confused

- **Multilevel queue and multilevel feedback queue:** only the feedback version lets processes move between queues.

## Prerequisites

- [Priority Scheduling](./priority-scheduling.md)
- [Round Robin Scheduling](./round-robin.md)
