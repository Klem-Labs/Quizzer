---
title: Shortest Process Next (SPN) Scheduling
subject: os
topic: cpu-scheduling
source: operating systems.pdf
source_pages: [43]
printed_pages: ["7.44"]
status: in_review
---

# Shortest Process Next (SPN) Scheduling

> **[Added]** SPN is also called Shortest Job First (SJF).

## How it works

1. This is a non-pre-emptive policy in which the process with the shortest expected processing time is selected next.
2. A short process will jump to the head of the queue past longer jobs.

## Worked example

Consider the following processes, such that all have arrived at time = 0.

| Process | Burst time |
| --- | --- |
| P1 | 5 |
| P2 | 9 |
| P3 | 6 |
| P4 | 3 |

Find the average waiting time using SPN.

The Gantt chart is:

| P4 | P1 | P3 | P2 |
| --- | --- | --- | --- |
| 0–3 | 3–8 | 8–14 | 14–23 |

$$\text{Average waiting time} = \frac{0 + 3 + 8 + 14}{4} = 6.25 \text{ ms}$$

## Properties

1. A difficulty with this policy is that we need to know, or at least estimate, the required processing time of each process.
2. High throughput is possible.
3. Provides good response time for short processes.
4. High overhead.
5. It penalizes long processes.
6. There is a possibility of starvation.

## Key facts

- SPN is non-pre-emptive and picks the shortest expected processing time.
- Long processes can starve if short ones keep arriving.
- **[Added]** When all processes are available at the same time, SPN gives the minimum average waiting time.

## Commonly confused

- **SPN and SRT:** SPN never interrupts the running process. SRT is its pre-emptive version.

## Prerequisites

- [CPU Scheduling Criteria](./scheduling-criteria.md)
- [Pre-emptive and Non-pre-emptive Scheduling](./preemptive-and-non-preemptive-scheduling.md)
