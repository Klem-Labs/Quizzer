---
title: Monitors
subject: os
topic: synchronization
source: operating systems.pdf
source_pages: [24]
printed_pages: ["7.25"]
status: in_review
---

# Monitors

A **monitor** is a programming language construct that encapsulates variables, access procedures and initialization code within an abstract data type. The monitor's variables may only be accessed via its access procedures, and only one process may be actively accessing the monitor at any one time. The access procedures are critical sections. A monitor may have a queue of processes that are waiting to access it.

1. If the data in a monitor represent some resource, then the monitor provides a mutual exclusion facility for accessing the resource.
2. A monitor supports synchronization by the use of **condition variables** that are contained within the monitor and accessible only within the monitor.

## Operations on condition variables

- **cwait(c):** Suspend execution of the calling process on condition c. The monitor is now available for use by another process.
- **csignal(c):** Resume execution of some process blocked after a wait on the same condition. If there are several such processes, choose one of them; if there is no such process, do nothing.

## Monitor syntax

```text
monitor monitor_name
{
    shared variable declarations;
    procedure body P1 (...) { }
    procedure body P2 (...) { }
    procedure body Pn (...) { }
    initialization code { }
}
```

## Schematic view of a monitor

![A monitor containing shared data, operations and initialization code, with an entry queue of waiting processes](./assets/monitor.svg)

## Monitor with condition variables

![A monitor in which condition variables X and Y each have their own queue, in addition to the entry queue](./assets/monitor-with-condition-variables.svg)

Each condition variable has its own queue of waiting processes, separate from the entry queue.

## Key facts

- Only one process can be active in a monitor at a time.
- Condition variables can be used only inside the monitor.
- `cwait` always suspends the caller and frees the monitor.

## Commonly confused

- **csignal and semsignal:** if no process is waiting, `csignal` does nothing and the signal is lost. `semsignal` increments the semaphore, so the signal is remembered.
- **[Added] Monitor and semaphore:** with a monitor, the language provides mutual exclusion. With semaphores, the programmer must place the waits and signals correctly.

## Prerequisites

- [Critical Section and Mutual Exclusion](./critical-section.md)
- [Semaphores](./semaphores.md)
