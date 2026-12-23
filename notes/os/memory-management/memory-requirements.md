---
title: Memory Hierarchy and Management Requirements
subject: os
topic: memory-management
source: operating systems.pdf
source_pages: [53, 54]
printed_pages: ["7.54", "7.55"]
status: in_review
---

# Memory Hierarchy and Management Requirements

## Basic concepts

- **Uniprogramming system:** Main memory is divided into two parts: the operating system (OS) part, and the program part (which is currently being executed).
- **Multiprogramming system:** Here the user part of memory must be further subdivided to accommodate multiple processes. The task of subdivision is carried out dynamically by the OS and is known as **memory management**.

## Memory hierarchy

![Memory hierarchy pyramid, from top to bottom: registers, cache, main memory, magnetic disk, magnetic tape](./assets/memory-hierarchy.svg)

The memory hierarchy has different types of storage systems in computers, arranged in a hierarchy with respect to speed and cost. If one moves down the hierarchy:

- access time increases
- cost per bit decreases
- memory capacity increases
- frequency of access by the processor decreases

The registers, cache and main memory are **volatile**, whereas magnetic disks and magnetic tapes are **non-volatile** storage devices.

## Memory management requirements

1. Relocation
2. Protection
3. Sharing
4. Logical organization
5. Physical organization

### Relocation

1. Relocation, the ability to execute processes independently from their physical location in memory, is central to memory management.
2. In a general purpose multiprogramming environment, a program cannot know in advance what processes will be running in memory when it is executed, nor how much memory the system has available for it, nor where it is located.
3. Hence a program must be compiled and linked in such a way that it can later be loaded starting from an unpredictable address in memory, an address that can even change during the execution of the process itself, if any swapping occurs.
4. The basic requirement for program relocation is that the references to memory it makes during execution must not contain absolute (physical) addresses of memory cells, but must be generated relatively, that is, as a distance measured in number of contiguous memory words from some known point.

### Protection

Each process should be protected against unwanted interference by other processes, whether accidental or intentional. Thus, programs in other processes should not be able to reference memory locations in a process for reading or writing purposes without permission.

### Sharing

1. Any protection mechanism must have the flexibility to allow several processes to access the same portion of main memory.
2. Processes that are cooperating on some task may need to share access to the same data structure.
3. The memory management system must therefore allow controlled access to shared areas of memory without compromising essential protection.

### Logical organization

Main memory in a computer system is organized as a linear address space consisting of a sequence of bytes or words. But most programs are organized into modules. If the OS and hardware can effectively deal with user programs and data in the form of modules, then there are some advantages:

1. Modules can be written and compiled independently.
2. Different degrees of protection can be given to different modules.
3. Modules can be shared among processes.

### Physical organization

Computer memory is organized in two levels: main memory and secondary memory. The flow of information between these two levels is a major concern. If this is assigned to the user, then there are some problems:

1. **Overlaying** may be needed. In overlaying, the various modules of a program can be assigned to the same region of memory, which wastes programmer time.
2. The programmer does not know at the time of coding how much space will be available or where that space will be.

So it must be handled by the system.

## Key facts

- Down the hierarchy: slower, cheaper per bit, larger and accessed less often.
- The five requirements are relocation, protection, sharing, logical organization and physical organization.
- Relocatable programs use relative addresses, not absolute ones.

## Commonly confused

- **Logical and physical organization:** logical organization is about modules in a program. Physical organization is about moving data between main and secondary memory.

## Prerequisites

- [Processes and the Process Control Block](../processes/process-and-pcb.md)
