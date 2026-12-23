---
title: Microkernels
subject: os
topic: os-fundamentals
source: operating systems.pdf
source_pages: [11]
printed_pages: ["7.12"]
status: in_review
---

# Microkernels

A **microkernel** is a small OS core that provides the foundation for modular extensions.

![Client process and device drivers run in user mode above the microkernel, which runs in kernel mode directly above the hardware](./assets/microkernel-architecture.svg)

In the figure, client processes and device drivers run in user mode. Only the microkernel runs in kernel mode, directly above the hardware.

> **[Added]** The microkernel keeps only essential functions, such as basic memory management, interprocess communication and basic scheduling. Other services run as user-mode processes and communicate by passing messages through the microkernel.

## Advantages of microkernel organization

- Uniform interfaces
- Extensibility
- Flexibility
- Portability
- Reliability
- Distributed system support
- Support for object-oriented OS

## Key facts

- Device drivers run in user mode in the architecture shown.
- Only the microkernel runs in kernel mode.

## Commonly confused

- **[Added] Microkernel and monolithic kernel:** a monolithic kernel runs most OS services in kernel mode. A microkernel is usually more reliable and extensible, but message passing adds performance overhead.

## Prerequisites

- [Execution Modes and System Calls](./execution-modes-and-system-calls.md)
