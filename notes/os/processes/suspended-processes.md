---
title: Suspended Processes and Swapping
subject: os
topic: processes
source: operating systems.pdf
source_pages: [5, 6]
printed_pages: ["7.6", "7.7"]
status: in_review
---

# Suspended Processes and Swapping

## Need for swapping

In the five-state process model using multiple blocked queues, the memory holds multiple processes. Moreover, the processor can move to another process when one process is blocked. But the processor is so much faster than I/O that it will be common for all of the processes in memory to be waiting for I/O. Thus, even with multiprogramming, a processor could be idle most of the time.

We can extend the main memory to accommodate more processes, but it is not an efficient solution. Another solution to this problem is **swapping**. Swapping involves moving part or all of a process from main memory to disk. When none of the processes in main memory is in the ready state, the OS swaps one of the blocked processes out onto disk into a **suspend queue**. The OS then brings in another process from the suspend queue or it honours a new process request. Then execution continues with the newly arrived process. With the use of swapping, another state is added to the process in the behaviour model.

## Model with one suspend state

![Five-state model plus a suspend state: blocked to suspend on suspend, and suspend to ready on activate](./assets/one-suspend-state.svg)

## Model with two suspend states

![Seven-state model with ready/suspend and blocked/suspend in addition to new, ready, running, blocked and exit](./assets/two-suspend-states.svg)

The four distinguishable states in this process model are as follows:

1. **Ready:** The process is in main memory and is available for execution.
2. **Blocked:** The process is in main memory and awaiting an event.
3. **Blocked/suspend:** The process is in secondary memory and awaiting an event.
4. **Ready/suspend:** The process is in secondary memory but is available for execution as soon as it is loaded into main memory.

> **[Corrected]** The source introduces these four states with the one-suspend-state figure, but they belong to the model with two suspend states.

### Transitions involving suspension

| From | To | Event |
| --- | --- | --- |
| New | Ready/suspend | Admit |
| Ready/suspend | Ready | Activate |
| Ready | Ready/suspend | Suspend |
| Blocked | Blocked/suspend | Suspend |
| Blocked/suspend | Blocked | Activate |
| Blocked/suspend | Ready/suspend | Event occurs |
| Running | Ready/suspend | Suspend (dotted in the figure) |

## Characteristics of a suspended process

1. The process is not immediately available for execution.
2. The process may or may not be waiting on an event.
3. The process was placed in a suspend state by either itself, a parent or the OS.

## Reasons for process suspension

- **Swapping:** To release sufficient main memory.
- **Other OS reason:** OS may suspend a background process.
- **Interactive user request:** A user may wish to suspend execution of a program.
- **Timing:** A process may be executed periodically and may be suspended in between.
- **Parent process request:** A parent process may wish to suspend execution of a descendant.

## Key facts

- Suspended processes are in secondary memory.
- When its event occurs, a blocked/suspend process becomes ready/suspend, not ready.
- Swapping is used when no process in main memory is ready.

## Commonly confused

- **Blocked and suspended:** blocked means waiting for an event. Suspended means not in main memory. A process can be either, both or neither.

## Prerequisites

- [Process States](./process-states.md)
