---
title: Pre-emptive and Non-pre-emptive Scheduling
subject: os
topic: cpu-scheduling
source: operating systems.pdf
source_pages: [41, 42]
printed_pages: ["7.42", "7.43"]
status: in_review
---

# Pre-emptive and Non-pre-emptive Scheduling

A scheduling policy is described by its selection function and its decision mode. The policies covered in this topic are FCFS, Round Robin, SPN, SRT (listed in the source as SRN), HRRN and Feedback.

## Selection function

1. Determines which process, among the ready processes, is selected next for execution.
2. This may depend on priority, resource requirements, or execution characteristics of the process.
3. Execution characteristics of a process include:
   - $w$ = waiting time
   - $e$ = execution time so far
   - $s$ = total service time required by the process, including $e$

> **[Corrected]** The source gives $S = w + e$. Service time does not include waiting time, and the response ratio formula $(W + S)/S$ used for HRRN depends on them being separate.

## Decision mode

It is of the following two types:

1. **Non-pre-emptive:** once the CPU has been allocated to a process, the process can keep the CPU until it releases it, either by terminating or switching to the waiting state.
2. **Pre-emptive:** the CPU can be taken away from a process during execution.

## Comparison of non-pre-emptive and pre-emptive scheduling

| | Non-pre-emptive scheduling | Pre-emptive scheduling |
| --- | --- | --- |
| 1 | Once a process has been allocated the CPU, the CPU cannot be taken away from that process. | The CPU can be taken away before the completion of the process. |
| 2 | No preference is given when a higher priority job comes. | It is useful when a higher priority job comes, as here the CPU can be snatched from a lower priority process. |
| 3 | The treatment of all processes is fairer. | The treatment of all processes is not fairer, as CPU snatching is done either due to constraints or due to a higher priority process's request for its execution. |
| 4 | It is a cheaper scheduling method. First come first served is an example. | It is a costlier scheduling method. Round Robin is an example. |

> **[Added]** Row 2 is about the running process. A non-pre-emptive scheduler can still use priority to choose the next process once the CPU is free. Row 3 is a generalization: Round Robin is pre-emptive and treats all processes fairly.

## Decision mode of each policy

| Policy | Decision mode |
| --- | --- |
| FCFS | Non-pre-emptive |
| Round Robin | Pre-emptive, at the time quantum |
| SPN | Non-pre-emptive |
| SRT | Pre-emptive, when a process arrives |
| HRRN | Non-pre-emptive |
| Multilevel feedback | Pre-emptive, at the time quantum |

## Key facts

- The selection function decides which process runs. The decision mode decides when the choice is made.
- Pre-emptive scheduling costs more.

## Commonly confused

- **[Added] Blocking and pre-emption:** a process that gives up the CPU to wait for I/O has not been pre-empted. This also happens under non-pre-emptive scheduling.

## Prerequisites

- [CPU Scheduling Basics](./scheduling-basics.md)
