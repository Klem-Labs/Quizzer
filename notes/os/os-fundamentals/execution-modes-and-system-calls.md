---
title: Execution Modes and System Calls
subject: os
topic: os-fundamentals
source: operating systems.pdf
source_pages: [7]
printed_pages: ["7.8"]
status: in_review
---

# Execution Modes and System Calls

## Modes of execution

Most processors support at least two modes of execution:

1. More-privileged mode
2. Less-privileged mode

Two modes are required to protect the OS and key OS tables from interference by user programs.

### More-privileged mode

This is also referred to as **system mode, control mode or kernel mode**. Certain instructions can only be executed in kernel mode (e.g., reading or altering a control register, viz., PSW, primitive I/O instructions, etc.). In this mode, the software has complete control of the processor and all its instructions, registers and memory.

> **[Corrected]** The source places the last sentence under user mode. Complete control of the processor belongs to kernel mode.

### Less-privileged mode

This is also referred to as **user mode**, because user programs typically would execute in this mode.

## Functions of the kernel

The kernel of the OS is a portion of the OS and encompasses the important system functions. The functions of an OS kernel are as follows:

- Process management
- Memory management
- I/O management
- Support functions

## System calls

In order to access the OS services, an interface is required, which is provided by the **system call**. All the system call routines are executed in kernel mode. Whenever a system call is invoked, the mode in the program status word (PSW) is changed from user mode to kernel mode.

> **[Corrected]** The source writes this change as "0 → 1" and expands PSW as "process status word". Many textbooks use the opposite values, with 0 for kernel mode and 1 for user mode, so the change is 1 → 0. The values depend on the processor.

System calls are of six types:

1. File system
2. Process
3. Scheduling
4. Interprocess communication
5. Socket
6. Miscellaneous

## Key facts

- Privileged instructions run only in kernel mode.
- The two modes protect the OS and its tables from user programs.
- A system call switches the processor from user mode to kernel mode.

## Commonly confused

- **[Added] System call and function call:** an ordinary function call stays in user mode. A system call enters kernel mode.

## Prerequisites

- [Operating System Roles and Services](./os-roles-and-services.md)
