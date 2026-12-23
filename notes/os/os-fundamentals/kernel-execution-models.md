---
title: Execution of the Operating System
subject: os
topic: os-fundamentals
source: operating systems.pdf
source_pages: [7, 8]
printed_pages: ["7.8", "7.9"]
status: in_review
---

# Execution of the Operating System

There are three possibilities to consider about OS execution:

1. Separate kernel
2. OS functions execute within user processes
3. OS functions execute as separate processes

## Separate kernel

![Processes P1 to Pn sit above a single separate kernel block](./assets/separate-kernel.svg)

Here the kernel of the OS is executed outside of any process. When the currently running process is interrupted or issues a supervisor call, the mode context of this process is saved and control is passed to the kernel.

## Execution within user processes

![Each process P1 to Pn contains its own OS functions, above common process switching functions](./assets/os-within-user-processes.svg)

We execute virtually all OS software in the context of a user process. To pass control from a user program to the OS, the mode context is saved and a mode switch takes place to an OS routine. A process switch is not performed, just a mode switch within the same process.

## Process-based OS

![User processes P1 to Pn and OS processes OS1 to OSk run side by side above process switching functions](./assets/os-as-separate-processes.svg)

Here the OS is a collection of system processes. This approach encourages the use of a modular OS with minimal, clean interfaces between the modules.

## Comparison

| | Separate kernel | Within user processes | Process-based OS |
| --- | --- | --- | --- |
| Where OS code runs | Outside any process | In the context of the user process | In separate system processes |
| Noted feature | Mode context is saved and control passes to the kernel | Only a mode switch is needed | Modular, with clean interfaces |

## Key facts

- With a separate kernel, OS code runs outside all processes.
- When OS functions run within user processes, calling the OS needs a mode switch but no process switch.
- A process-based OS is a collection of system processes.

## Commonly confused

- **Mode switch and process switch:** a mode switch changes the privilege level. A process switch changes which process is running.

## Prerequisites

- [Execution Modes and System Calls](./execution-modes-and-system-calls.md)
