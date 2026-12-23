---
title: Highest Response Ratio Next (HRRN) Scheduling
subject: os
topic: cpu-scheduling
source: operating systems.pdf
source_pages: [44]
printed_pages: ["7.45"]
status: in_review
---

# Highest Response Ratio Next (HRRN) Scheduling

## How it works

This algorithm works on the principle that it first executes the job which has the highest response ratio. We define response ratio as the ratio between turnaround time and service time.

$$\text{Response ratio} = \frac{W + S}{S}$$

where

- $W$ = time spent waiting for the processor
- $S$ = service time

This response ratio is also named normalized turnaround time.

> **[Corrected]** The source's sentence says "the ratio between turnaround time and response time". Its formula divides by service time, which is the correct definition.

## Worked example

Consider 5 processes with their arrival and service times:

| Process | Arrival time | Service time |
| --- | --- | --- |
| P1 | 0 | 3 |
| P2 | 2 | 6 |
| P3 | 4 | 4 |
| P4 | 6 | 5 |
| P5 | 8 | 2 |

What is the average turnaround time using the HRRN technique?

The Gantt chart is:

| P1 | P2 | P3 | P5 | P4 |
| --- | --- | --- | --- | --- |
| 0–3 | 3–9 | 9–13 | 13–15 | 15–20 |

> **[Added]** Response ratios at each decision with more than one process waiting:
>
> | Time | P3 | P4 | P5 | Chosen |
> | --- | --- | --- | --- | --- |
> | 9 | (5 + 4)/4 = 2.25 | (3 + 5)/5 = 1.6 | (1 + 2)/2 = 1.5 | P3 |
> | 13 | finished | (7 + 5)/5 = 2.4 | (5 + 2)/2 = 3.5 | P5 |

$$\text{Average turnaround time} = \frac{3 + (6 + 1) + (4 + 5) + (5 + 9) + (2 + 5)}{5} = \frac{40}{5} = 8 \text{ ms}$$

Each bracket is service time + waiting time.

## Properties

1. It is a non-pre-emptive scheduling algorithm.
2. High throughput.
3. Provides good response time.
4. High overhead.
5. Good balance of any type of processes.
6. No starvation.

## Key facts

- Response ratio = (waiting time + service time) / service time.
- **[Added]** The ratio is 1 when a process arrives and grows as it waits. Short processes gain ratio faster, and long ones still get their turn eventually, so there is no starvation.

## Commonly confused

- **Response ratio and response time:** response ratio is a priority value with no unit. Response time is the time until the first response.
- **HRRN and SPN:** both favour short processes, but HRRN also accounts for waiting time and so avoids starvation.

## Prerequisites

- [CPU Scheduling Criteria](./scheduling-criteria.md)
- [Shortest Process Next (SPN) Scheduling](./shortest-process-next.md)
