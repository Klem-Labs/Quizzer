---
title: First Come First Served (FCFS) Scheduling
subject: os
topic: cpu-scheduling
source: operating systems.pdf
source_pages: [42]
printed_pages: ["7.43"]
status: in_review
---

# First Come First Served (FCFS) Scheduling

The process that requests the CPU first is allocated the CPU first. It is non-pre-emptive scheduling and the average waiting time is quite long.

## Worked example

Consider the following processes:

| Process | CPU burst time (ms) |
| --- | --- |
| P1 | 20 |
| P2 | 5 |
| P3 | 3 |

Find the average waiting time.

### Order P1, P2, P3

Suppose they are in the order P1, P2, P3 at time 0. The Gantt chart is:

| P1 | P2 | P3 |
| --- | --- | --- |
| 0–20 | 20–25 | 25–28 |

$$\text{Average waiting time} = \frac{0 + 20 + 25}{3} = 15 \text{ ms}$$

### Order P3, P2, P1

If they arrived in the order P3, P2, P1, the Gantt chart is:

| P3 | P2 | P1 |
| --- | --- | --- |
| 0–3 | 3–8 | 8–28 |

$$\text{Average waiting time} = \frac{0 + 3 + 8}{3} = \frac{11}{3} = 3.67 \text{ ms}$$

## Properties

1. Throughput is not that much emphasized.
2. Response time may be high, especially if there is a large variance in process execution times.
3. Minimum overhead required.
4. It penalizes short processes, and also penalizes I/O-bound processes.
5. There is no possibility of starvation.

## Advantages

1. Simple and brutally fair.
2. It is suitable for batch systems.

## Disadvantages

1. The average waiting time is not minimal.
2. Not suitable for time sharing systems like Unix.
3. **Convoy effect:** short processes behind a long process result in lower CPU utilization.

## Key facts

- FCFS is non-pre-emptive and has no starvation.
- Average waiting time depends heavily on arrival order: 15 ms against 3.67 ms for the same three processes.
- The convoy effect is short processes stuck behind a long one.

## Commonly confused

- **[Added] Convoy effect and starvation:** in the convoy effect, short processes wait a long time but do run eventually. In starvation, a process may never run.

## Prerequisites

- [CPU Scheduling Criteria](./scheduling-criteria.md)
