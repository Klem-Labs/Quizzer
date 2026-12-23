---
title: Process States
subject: os
topic: processes
source: operating systems.pdf
source_pages: [4, 5]
printed_pages: ["7.5", "7.6"]
status: in_review
---

# Process States

The behaviour of an individual process can be characterized by listing the sequence of instructions that executed for that process. This listing is referred to as a **trace** of the process. The behaviour of a processor is shown by listing the traces of the various processes that are interleaved.

A **dispatcher** is a small program that switches the processor from one process to another.

## Two-state process model

In the simplest possible process model, at any time, a process is either being executed by a processor or not. That is, a process may be in one of two states: **running** or **not running**.

> **[Corrected]** The source says "a processor may be in one of two states". The states belong to the process.

![(a) State transition: enter to not running, dispatch to running, pause back to not running, exit from running. (b) Queuing diagram: a single queue feeds the processor, and paused processes rejoin the queue](./assets/two-state-process-model.svg)

When the OS creates a new process, it creates the PCB for the process and enters that process into the system in the not running state. The process exists, is known to the OS, and is waiting for an opportunity to execute. From time to time, the currently running process will be interrupted and the dispatcher portion of the OS will select some other process to run. The former process moves from the running state to the not running state and one of the other processes moves to the running state.

Processes that are not running must be kept in some sort of queue, waiting their turn to execute. Part (b) of the figure shows the structure. There is a single queue in which each entry is a pointer to the PCB of a particular process.

## Five-state model

1. **New:** The process is created but not admitted to the pool of executable processes.
2. **Running:** Process in execution, that is, it is using the CPU.
3. **Blocked:** Waiting for some event to occur (e.g., I/O) before it can continue execution.
4. **Ready:** The process is ready for execution and is just waiting for the CPU.
5. **Exit:** The process has been aborted by its parent process or has finished its execution.

![Five-state model: new to ready, ready to running on dispatch, running to ready on timeout, running to blocked on event wait, blocked to ready when the event occurs, running to exit on release](./assets/five-state-process-model.svg)

### Possible transitions

1. **NULL → New:** A new process is created to execute a program.
2. **New → Ready:** The OS will move a process from the New state to the Ready state when it is prepared to take on an additional process.
3. **Ready → Running:** When it is time to select a process to run, the OS chooses one of the processes in the Ready state.
4. **Running → Exit:** The currently running process is terminated by the OS if the process indicates that it has completed or if it aborts.
5. **Running → Ready:** The reasons for this transition are:
   - The running process has reached the maximum allowable time for uninterrupted execution.
   - As the OS assigns different levels of priority to different processes, there will be pre-emption.
   - A process may voluntarily release control of the processor.
6. **Running → Blocked:** A process is put in the blocked state if it requests something for which it must wait.
7. **Blocked → Ready:** This transition occurs when the event for which the process has been waiting occurs.
8. **Ready → Exit:** A parent may terminate a child process at any time.
9. **Blocked → Exit:** A parent may terminate any blocked process.

The last two transitions are not drawn in the figure.

### Queuing model for the five-state model

![Processes are admitted to the ready queue and dispatched to the processor; on timeout they rejoin the ready queue, and on event wait they join a single blocked queue until the event occurs](./assets/single-blocked-queue.svg)

## Key facts

- The five states are New, Ready, Running, Blocked and Exit.
- Only a ready process can be dispatched. There is no Blocked → Running transition.
- A process blocks only from the Running state.

## Commonly confused

- **Ready and blocked:** a ready process needs only the CPU. A blocked process is waiting for an event.
- **Timeout and event wait:** on timeout the process goes to Ready. On event wait it goes to Blocked.

## Prerequisites

- [Processes and the Process Control Block](./process-and-pcb.md)
