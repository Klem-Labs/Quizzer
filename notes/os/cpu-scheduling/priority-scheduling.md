---
title: Priority Scheduling
subject: os
topic: cpu-scheduling
source: operating systems.pdf
source_pages: [41]
printed_pages: ["7.42"]
status: in_review
---

# Priority Scheduling

## Use of priorities

Each process is assigned a priority, and the scheduler will always choose a process of higher priority over one of lower priority.

## Priority queuing

![Priority queuing: admitted processes join one of the ready queues RQ0 to RQn, are dispatched to the processor, and then are released, pre-empted back to a ready queue, or wait in the blocked queue](./assets/priority-queuing.svg)

Here $RQ_0, RQ_1, \ldots, RQ_n$ are ready queues with priority($RQ_i$) > priority($RQ_j$) for $i < j$. The scheduler starts with $RQ_0$ processes; if it is empty, it chooses a process from $RQ_1$, and so on.

Paths shown in the figure:

- **Admit:** a new process enters one of the ready queues.
- **Dispatch:** a process moves from a ready queue to the processor.
- **Release:** a finished process leaves the processor.
- **Pre-emption:** a running process returns to a ready queue.
- **Event wait:** a running process moves to the blocked queue.
- **Event occur:** a blocked process returns to a ready queue.

## Starvation and aging

> **[Added]** The source mentions aging under scheduling criteria but does not link it to this scheme. If higher priority processes keep arriving, a lower priority process may never run. This is starvation. Aging prevents it by raising the priority of processes that have waited a long time.

## Worked example: non-pre-emptive vs pre-emptive

> **[Added]** Assume a **smaller priority number means higher priority** (1 is highest).

| Process | Arrival time | Burst time | Priority |
| --- | --- | --- | --- |
| P1 | 0 | 6 | 3 |
| P2 | 1 | 4 | 1 |
| P3 | 2 | 2 | 2 |
| P4 | 3 | 3 | 4 |

### Non-pre-emptive priority

Once P1 starts at $t = 0$, it runs to completion even though higher-priority P2 arrives at $t = 1$.

| P1 | P2 | P3 | P4 |
| --- | --- | --- | --- |
| 0–6 | 6–10 | 10–12 | 12–15 |

| Process | Completion | Turnaround (CT − AT) | Waiting (TAT − BT) |
| --- | --- | --- | --- |
| P1 | 6 | 6 | 0 |
| P2 | 10 | 9 | 5 |
| P3 | 12 | 10 | 8 |
| P4 | 15 | 12 | 9 |

$$\text{Avg TAT} = \frac{6 + 9 + 10 + 12}{4} = 9.25 \qquad \text{Avg WT} = \frac{0 + 5 + 8 + 9}{4} = 5.50$$

### Pre-emptive priority

When P2 (priority 1) arrives at $t = 1$, it immediately pre-empts P1 (priority 3). After P2 finishes at $t = 5$, P3 (priority 2) runs before P1 resumes.

| P1 | P2 | P3 | P1 | P4 |
| --- | --- | --- | --- | --- |
| 0–1 | 1–5 | 5–7 | 7–12 | 12–15 |

| Process | Completion | Turnaround (CT − AT) | Waiting (TAT − BT) |
| --- | --- | --- | --- |
| P1 | 12 | 12 | 6 |
| P2 | 5 | 4 | 0 |
| P3 | 7 | 5 | 3 |
| P4 | 15 | 12 | 9 |

$$\text{Avg TAT} = \frac{12 + 4 + 5 + 12}{4} = 8.25 \qquad \text{Avg WT} = \frac{6 + 0 + 3 + 9}{4} = 4.50$$

## Key facts

- $RQ_0$ is the highest priority queue.
- A lower priority queue is served only when all higher priority queues are empty.

## Commonly confused

- **[Added] Priority number and priority level:** in this figure a smaller number means a higher priority. Some problems use the opposite convention, so check the question.
- **[Added] Pre-emptive and non-pre-emptive priority scheduling:** priority scheduling can be either. They differ when a higher priority process arrives while a lower priority one is running.

## Prerequisites

- [CPU Scheduling Criteria](./scheduling-criteria.md)
- [Pre-emptive and Non-pre-emptive Scheduling](./preemptive-and-non-preemptive-scheduling.md)
