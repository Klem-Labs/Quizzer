---
title: Process Creation and Termination
subject: os
topic: processes
source: operating systems.pdf
source_pages: [4, 7]
printed_pages: ["7.5", "7.8"]
status: in_review
---

# Process Creation and Termination

## Process creation

When a new process is to be added to those currently being managed, the OS builds the data structures that are used to manage the process and allocates address space in main memory to the process.

### Events that lead to process creation

1. New batch job
2. Interactive logon
3. Created by OS to provide a service
4. Spawned by existing process

When the OS creates a process at the explicit request of another process, the action is referred to as **process spawning**. When one process spawns another, the former is referred to as the **parent process** and the spawned process is referred to as the **child process**.

### Steps in process creation

If the OS decides to create a process, it proceeds as follows:

1. Assign a unique process identifier to the new process.
2. Allocate space for the process.
3. Initialize the PCB.
4. Set the appropriate linkages.
5. Create or expand other data structures.

> **[Corrected]** The source says "If the OS decides to create a table". The heading and steps are about creating a process.

## Process termination

The following are the reasons for process termination:

1. **Normal completion:** Process executes an OS service call to indicate its completion.
2. **Time limit exceeded:** The process has run longer than the specified total time limit.
3. **Memory unavailable:** The process requires more memory than the system can provide.
4. **Bounds violation:** The process tries to access a memory location that it is not allowed to access.
5. **Protection error:** The process attempts to use a resource that it is not allowed to access.
6. **Arithmetic error:** The process tries a prohibited computation.
7. **Time overrun:** The process has waited longer than a specified maximum for a certain event to occur.
8. **I/O failure:** Error occurs during input or output.
9. **Invalid instruction:** The process attempts to execute a non-existent instruction.
10. **Privileged instruction:** The process attempts to use an instruction reserved for the OS.
11. **Data misuse:** A piece of data is of the wrong type or is not initialized.
12. **Operator or OS intervention.**
13. **Parent termination.**
14. **Parent request.**

## Key facts

- Four events lead to process creation: new batch job, interactive logon, OS service and spawning.
- The process identifier is assigned first, before space is allocated.

## Commonly confused

- **Time limit exceeded and time overrun:** the first is running for too long. The second is waiting for too long.
- **Bounds violation and protection error:** the first concerns a memory location. The second concerns a resource, such as a file.
- **Invalid instruction and privileged instruction:** the first does not exist. The second exists but is reserved for the OS.

## Prerequisites

- [Processes and the Process Control Block](./process-and-pcb.md)
