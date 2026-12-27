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

## Worked example

> **[Added]** Consider a 3-level feedback queue: **Q0** = Round Robin ($q = 4$, highest priority), **Q1** = Round Robin ($q = 8$), **Q2** = FCFS (lowest priority). Every arriving process enters Q0 and is demoted one level if it does not finish within its queue's time quantum. No aging is used here.

| Process | Arrival time | Burst time |
| --- | --- | --- |
| P1 | 0 | 18 |
| P2 | 2 | 10 |
| P3 | 5 | 3 |

Gantt chart:

| P1 (Q0) | P2 (Q0) | P3 (Q0) | P1 (Q1) | P2 (Q1) | P1 (Q2) |
| --- | --- | --- | --- | --- | --- |
| 0–4 | 4–8 | 8–11 | 11–19 | 19–25 | 25–31 |

Step-by-step trace:

| Interval | Queue | Running | Time used | Remaining | Outcome |
| --- | --- | --- | --- | --- | --- |
| 0–4 | Q0 | P1 | 4 | 14 | Quantum expired → demoted to Q1 (P2 arrived at 2) |
| 4–8 | Q0 | P2 | 4 | 6 | Quantum expired → demoted to Q1 (P3 arrived at 5) |
| 8–11 | Q0 | P3 | 3 | 0 | Short job completes in Q0 |
| 11–19 | Q1 | P1 | 8 | 6 | Quantum expired → demoted to Q2 |
| 19–25 | Q1 | P2 | 6 | 0 | Completes in Q1 |
| 25–31 | Q2 | P1 | 6 | 0 | Completes in Q2 (FCFS) |

| Process | Arrival | Burst | Completion | Turnaround (CT − AT) | Waiting (TAT − BT) | Response (Start − AT) |
| --- | --- | --- | --- | --- | --- | --- |
| P1 | 0 | 18 | 31 | 31 | 13 | 0 |
| P2 | 2 | 10 | 25 | 23 | 13 | 2 |
| P3 | 5 | 3 | 11 | 6 | 3 | 3 |

$$\text{Avg TAT} = \frac{31 + 23 + 6}{3} = 20.0 \qquad \text{Avg WT} = \frac{13 + 13 + 3}{3} = 9.67$$

Notice how the short job **P3** finishes immediately in Q0 with low response time, while the CPU-bound job **P1** sinks down to Q2.

## Key facts

- Multilevel queue: the queue assignment is permanent.
- Multilevel feedback queue: processes move down for using too much CPU time and may move up after waiting too long.
- Five parameters define a multilevel feedback queue scheduler.

## Commonly confused

- **Multilevel queue and multilevel feedback queue:** only the feedback version lets processes move between queues.

## Prerequisites

- [Priority Scheduling](./priority-scheduling.md)
- [Round Robin Scheduling](./round-robin.md)
