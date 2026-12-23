---
title: Round Robin Scheduling
subject: os
topic: cpu-scheduling
source: operating systems.pdf
source_pages: [42, 43]
printed_pages: ["7.43", "7.44"]
status: in_review
---

# Round Robin Scheduling

## How it works

1. It is designed for time sharing systems.
2. Similar to FCFS with pre-emption added.
3. Each process gets a small amount of CPU time (a time slice), usually 10–100 ms.
4. After the time slice has elapsed, the process is pre-empted and added to the end of the ready queue.
5. The scheduler picks the first process from the ready queue, sets a timer to interrupt after one time quantum and then dispatches the process. One of the following happens:
   - The process may have a CPU burst of less than 1 time quantum. **[Added]** It then releases the CPU voluntarily, and the scheduler picks the next process.
   - The CPU burst time of the currently executing process is longer than one time quantum. In this case, the timer will go off and cause an interrupt, a context switch is then executed, and the process is put at the tail of the ready queue.
6. Average waiting time is quite long.

## Time quantum and context switches

Let us assume that we have only one process of 10 time units.

| Quantum | Time slices | Switches |
| --- | --- | --- |
| 12 | 0–10 | 0 |
| 6 | 0–6, 6–10 | 1 |
| 1 | 0–1, 1–2, 2–3, 3–4, 4–5, 5–6, 6–7, 7–8, 8–9, 9–10 | 9 |

## Worked example

Consider the following processes, arrival times and CPU processing requirements with the Round Robin scheduling algorithm.

| Process | CPU time | Arrival time |
| --- | --- | --- |
| A | 8 | 0 |
| B | 1 | 1 |
| C | 2 | 3 |
| D | 1 | 4 |
| E | 5 | 2 |

What will be the mean turnaround time if the time quantum is 4 msec?

The Gantt chart is:

| A | B | E | C | D | A | E |
| --- | --- | --- | --- | --- | --- | --- |
| 0–4 | 4–5 | 5–9 | 9–11 | 11–12 | 12–16 | 16–17 |

> **[Added]** At time 4, D arrives just as A's quantum ends. This solution puts D in the ready queue ahead of A.

Turnaround time = finish time − arrival time

| Process | Turnaround time |
| --- | --- |
| A | 16 − 0 = 16 |
| B | 5 − 1 = 4 |
| C | 11 − 3 = 8 |
| D | 12 − 4 = 8 |
| E | 17 − 2 = 15 |

$$\text{Mean turnaround time} = \frac{16 + 4 + 8 + 8 + 15}{5} = 10.2 \text{ msec}$$

## Performance

1. If there are $n$ processes in the ready queue and the time quantum is $q$, then each process gets $\frac{1}{n}$ of the CPU time in chunks of at most $q$ time units at once.
2. No process waits more than $(n - 1)q$ time units until the next time quantum.
3. The performance of Round Robin depends on the time slice. If it is very large, it is the same as FCFS. If $q$ is very small, overhead is too high as the number of context switches increases.

## Properties

1. Throughput is low if the quantum is too small.
2. Provides good response time for short processes.
3. Minimum overhead.
4. All processes are treated fairly.
5. No starvation.

> **[Added]** "Minimum overhead" holds only when the quantum is large compared with the context switch time. See point 3 under Performance.

## Key facts

- Round Robin is FCFS plus pre-emption at the end of each time quantum.
- Large $q$ behaves like FCFS. Very small $q$ wastes time on context switches.
- The maximum wait for the next quantum is $(n - 1)q$, ignoring context switch time.

## Commonly confused

- **[Added] Response time and turnaround time:** Round Robin improves response time, but its average turnaround time is often worse than that of SPN.

## Prerequisites

- [First Come First Served (FCFS) Scheduling](./first-come-first-served.md)
- [Pre-emptive and Non-pre-emptive Scheduling](./preemptive-and-non-preemptive-scheduling.md)
