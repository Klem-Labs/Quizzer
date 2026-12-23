---
title: Shortest Remaining Time (SRT) Scheduling
subject: os
topic: cpu-scheduling
source: operating systems.pdf
source_pages: [43, 44]
printed_pages: ["7.44", "7.45"]
status: in_review
---

# Shortest Remaining Time (SRT) Scheduling

> **[Added]** SRT is also called Shortest Remaining Time First (SRTF) or pre-emptive SJF. The source's list of policies calls it SRN.

## How it works

1. It is a pre-emptive version of SPN.
2. Here the scheduler always chooses the process that has the shortest expected remaining processing time.
3. When a new process joins the ready queue, it may in fact have a shorter remaining time than the currently running process.
4. Accordingly, the scheduler may pre-empt the current process when a new process becomes ready.

## Worked example

Consider the following processes. Find the average waiting time for SRT.

| Process | Arrival time | Burst time |
| --- | --- | --- |
| P1 | 0 | 8 |
| P2 | 1 | 4 |
| P3 | 2 | 9 |
| P4 | 3 | 5 |

The Gantt chart is:

| P1 | P2 | P4 | P1 | P3 |
| --- | --- | --- | --- | --- |
| 0–1 | 1–5 | 5–10 | 10–17 | 17–26 |

> **[Added]** At time 1, P2 needs 4 units and P1 still needs 7, so P2 pre-empts P1.

$$\text{Average waiting time} = \frac{(10 - 1) + (1 - 1) + (17 - 2) + (5 - 3)}{4} = \frac{9 + 0 + 15 + 2}{4} = \frac{26}{4} = 6.5 \text{ ms}$$

Here P3 starts at time 17 but its arrival time was 2. So the waiting time of P3 will be (17 − 2).

## Properties

1. High throughput.
2. Provides good response time.
3. High overhead.
4. Penalizes long processes.
5. Starvation is possible.

## Key facts

- SRT compares remaining time, not the original burst time.
- Pre-emption can occur when a new process becomes ready.
- Long processes can starve.

## Commonly confused

- **SRT and SPN:** SRT may pre-empt the running process. SPN does not.
- **[Added] SRT and Round Robin:** both are pre-emptive. Round Robin pre-empts when a quantum ends, while SRT pre-empts when a shorter process becomes ready.

## Prerequisites

- [Shortest Process Next (SPN) Scheduling](./shortest-process-next.md)
