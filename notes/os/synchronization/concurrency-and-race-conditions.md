---
title: Concurrency and Race Conditions
subject: os
topic: synchronization
source: operating systems.pdf
source_pages: [16, 17, 18]
printed_pages: ["7.17", "7.18", "7.19"]
status: in_review
---

# Concurrency and Race Conditions

## Basic concepts

- **Multiprogramming:** It deals with the management of multiple processes within a uniprocessor system.
- **Multiprocessing:** It deals with the management of multiple processes within a multiprocessor.

Fundamental to operating system design is **concurrency**. Concurrency encompasses a host of design issues, including communication among processes, sharing of and competing for resources, synchronization of the activities of multiple processes and allocation of processor time to processes.

## Principles of concurrency

There are two examples of concurrent processing:

1. In a single-processor multiprogramming system, processes are **interleaved** in time to yield the appearance of simultaneous execution.
2. In a multiprocessor system, it is possible not only to interleave the execution of multiple processes but also to **overlap** them.

There are three problems with these techniques:

1. Problem with sharing of global resources.
2. Problem with allocation of resources optimally.
3. Problem with locating a programming error, as results are not deterministic and reproducible.

### Example: sharing a global variable

```c
void process()
{
    in = getchar();
    out = in;
    putchar(out);
}
```

The procedure `process` reads a character and prints it. Suppose that we have a uniprocessor system with a single user, who is running multiple applications. All the applications share this common procedure for reading and printing, for efficient and close interaction among them. But this sharing leads to problems. For example:

1. Process P1 invokes `process` and is interrupted immediately after `getchar` returns its value and stores it in `in`. Here the most recently entered character `C` is stored in the variable `in`.
2. Now process P2 is activated and it invokes `process`, which runs to conclusion, inputting and then displaying a single character, `D`, on the screen.
3. Process P1 is resumed. By this time, the value `C` has been overwritten in `in` and therefore lost. Instead `in` contains `D`, which is transferred to `out` and displayed.

Here the problem is with sharing a global variable. To avoid this type of problem, we impose rules, such as: only one process at a time may enter `process`, and once in `process` the procedure must run to completion before it is available for another process.

This problem is also applicable to multiprocessor systems.

## Race condition

A **race condition** occurs when multiple processes or threads read and write data items so that the final result depends on the order of execution of instructions in the multiple processes.

**Example:** Let P1 and P2 be two processes that share global variables a and b, with initial values a = 0, b = 1. At some point in its execution, P1 executes `a = a + b` and P2 executes `b = a + b`.

| Order | Final a | Final b |
| --- | --- | --- |
| P1 before P2 | 1 | 2 |
| P2 before P1 | 1 | 1 |

## OS concerns for concurrency

1. The OS must be able to keep track of various processes using PCBs.
2. The OS must allocate and deallocate various resources for each active process.
3. The OS must protect the data and physical resources of each process.
4. The functioning of a process and the output it produces must be independent of the speed at which its execution is carried out relative to the speed of other concurrent processes.

## Basic definitions

| Term | Definition |
| --- | --- |
| Atomic operation | A sequence of one or more statements that appears to be indivisible, that is, no process will interrupt the operation. |
| Critical section | A section of code within a process that requires access to shared resources and that must not be executed while another process is in a corresponding section of code. |
| Deadlock | A situation in which two or more processes are unable to proceed because each is waiting for one of the others to do something. |
| Mutual exclusion | The requirement that when one process is in a critical section that accesses shared resources, no other process may be in a critical section that accesses any of those shared resources. |
| Race condition | A situation in which multiple threads or processes read and write a shared data item and the final result depends on the relative timing of their execution. |
| Starvation | A situation in which a runnable process is overlooked indefinitely by the scheduler; although it is able to proceed, it is never chosen. |

## Key facts

- Single processors interleave processes. Multiprocessors interleave and overlap them.
- A race condition makes the result depend on timing.
- Race conditions can occur on a uniprocessor as well as a multiprocessor.

## Commonly confused

- **Deadlock and starvation:** in deadlock, processes wait for each other and none can proceed. In starvation, a process could proceed but is never chosen.

## Prerequisites

- [Processes and the Process Control Block](../processes/process-and-pcb.md)
