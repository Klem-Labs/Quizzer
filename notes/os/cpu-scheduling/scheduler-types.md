---
title: Types of Processor Scheduling
subject: os
topic: cpu-scheduling
source: operating systems.pdf
source_pages: [40, 41]
printed_pages: ["7.41", "7.42"]
status: in_review
---

# Types of Processor Scheduling

There are three types of processor scheduling:

1. Long-term scheduling
2. Medium-term scheduling
3. Short-term scheduling

## Levels of scheduling

The following figure relates the scheduling functions to the process state transition diagram:

![Levels of scheduling: short-term scheduling covers running, ready and blocked; medium-term adds the two suspended states; long-term adds new and exit](./assets/levels-of-scheduling.svg)

Transitions shown in the figure:

| From | To |
| --- | --- |
| New | Ready, or Ready/suspend |
| Ready | Running, or Ready/suspend |
| Running | Ready, Blocked, or Exit |
| Blocked | Ready, or Blocked/suspend |
| Blocked/suspend | Blocked, or Ready/suspend |
| Ready/suspend | Ready |

## Long-term scheduling

1. This is performed when a new process is created. This is also called **job scheduling**.
2. This is a decision whether to add a new process to the set of processes that is currently active.
3. It controls the degree of multiprogramming.
4. The long-term scheduler creates processes from the queue when it can.
5. This involves two decisions:
   - The scheduler must decide when the OS can take on one or more additional processes.
   - The scheduler must decide which job(s) to accept and turn into processes.

## Medium-term scheduling

1. It is a part of the swapping function.
2. This is a decision whether to add a process to those that are at least partially in main memory and therefore available for execution.

## Short-term scheduling

1. It is the decision regarding which ready process is to be executed next.
2. This is also known as the **CPU scheduler**.
3. This is invoked whenever an event occurs that may lead to the blocking of the current process or that may provide an opportunity to pre-empt a currently running process in favour of another. Examples of such events: clock interrupts, I/O interrupts, OS calls, etc.
4. Another term involved in short-term scheduling is the **dispatcher**, which is a module that gives control of the CPU to the process selected by the short-term scheduler.

## Comparison

> **[Added]** This table restates the sections above, except for the frequency row.

| | Long-term | Medium-term | Short-term |
| --- | --- | --- | --- |
| Other name | Job scheduler | Part of swapping | CPU scheduler |
| Decides | Which new processes to admit | Which processes to bring (partially) into memory | Which ready process runs next |
| Invoked | Least often | In between | Most often |

## Key facts

- The long-term scheduler controls the degree of multiprogramming.
- Medium-term scheduling is part of swapping.
- Clock interrupts, I/O interrupts and OS calls can invoke the short-term scheduler.

## Commonly confused

- **Scheduler and dispatcher:** the short-term scheduler selects the process. The dispatcher gives it the CPU.
- **[Added] Long-term and medium-term:** the long-term scheduler admits new processes. The medium-term scheduler handles processes that already exist, by swapping them in or out.

## Prerequisites

- **[Added]** Process states, including the two suspended states
