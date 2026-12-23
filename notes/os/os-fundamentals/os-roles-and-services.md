---
title: Operating System Roles and Services
subject: os
topic: os-fundamentals
source: operating systems.pdf
source_pages: [2, 3]
printed_pages: ["7.3", "7.4"]
status: in_review
---

# Operating System Roles and Services

An **operating system (OS)** is a program that controls the execution of application programs and acts as an interface between applications and the computer hardware.

## Objectives of an OS

1. **Convenience:** An OS makes a computer more convenient to use.
2. **Efficiency:** An OS allows the computer system resources to be used in an efficient manner.
3. **Ability to evolve:** An OS should be constructed in such a way as to permit the effective development, testing and introduction of new system functions without interfering with service.

## OS as a user–computer interface

The figure shows the hardware and software used in providing applications to a user in a layered fashion.

![Layers from top to bottom: application programs used by the end user, utilities and operating system used by the programmer, and computer hardware used by the OS designer](./assets/computer-system-layers.svg)

- The end user of the application is not concerned with the details of computer hardware.
- Utilities implement the frequently used functions that assist in program creation, the management of files and control of input/output (I/O) devices.
- The most important collection of system programs comprises the OS. The OS masks the details of the hardware from the programmer and provides the programmer with a convenient interface for using the system.

## Services of an OS

1. **Program development:** An OS provides a variety of facilities and services, such as editors and debuggers, to assist programmers in creating programs.
2. **Program execution:** An OS handles the scheduling duties of program execution for the user.
3. **Access to I/O devices:** An OS provides a uniform interface that hides the details of I/O devices so that programmers can access the I/O devices using simple reads and writes.
4. **Controlled access to files:** In a system with multiple users, an OS provides protection mechanisms to control access to the files.
5. **System access:** For shared or public systems, an OS controls access to the system as a whole and to specific system resources.
6. **Error detection and response:** An OS must provide a response that clears the error condition with the least impact on running applications.
7. **Accounting:** A good OS will collect usage statistics for various resources and monitor performance parameters (viz., response time).

## OS as resource manager

A computer is a set of resources for the movement, storage and processing of data and for the control of these functions. An OS is responsible for managing these resources.

1. An OS functions in the same way as ordinary computer software, that is, it is a program or suite of programs executed by the processor.
2. An OS frequently relinquishes control and must depend on the processor to allow it to regain control.

The OS directs the processor in the use of the other system resources and in the timing of its execution of other programs.

![The OS manages main memory holding OS software, programs and data, the processors, the I/O controllers and devices, and storage](./assets/os-as-resource-manager.svg)

A portion of the OS lies in the main memory. This includes the **kernel** or **nucleus**, which contains the most frequently used functions in the OS and, at a given time, other portions of the OS currently in use. The remainder of main memory contains user programs and data. The allocation of this resource is controlled jointly by the OS and memory management hardware in the processor.

## Bootstrap

**Bootstrap** is an initial program which runs when a computer is powered up or restarted. Its task is to initialize system aspects, from CPU registers to device controllers to memory contents. It is stored within the computer hardware, in what is known as firmware (EEPROM).

> **[Added]** The bootstrap program then loads the OS kernel into main memory and starts it.

## Key facts

- The three objectives of an OS are convenience, efficiency and ability to evolve.
- The kernel holds the most frequently used OS functions and stays in main memory.
- Main memory allocation is controlled jointly by the OS and memory management hardware.
- The bootstrap program is stored in firmware.

## Commonly confused

- **[Added] OS and kernel:** the kernel is the core part of the OS. The OS also includes parts that are loaded only when needed.

## Prerequisites

None.
