---
title: Processes and the Process Control Block
subject: os
topic: processes
source: operating systems.pdf
source_pages: [3, 4, 6, 7]
printed_pages: ["7.4", "7.5", "7.7", "7.8"]
status: in_review
---

# Processes and the Process Control Block

## Process

A **process** is an instance of a program in execution. Two essential elements of a process are:

1. Program code
2. Set of data

## Process control block (PCB)

At any given point in time, while the program is executing, the process can be uniquely characterized by a number of elements, including the following:

1. Identifier
2. State
3. Priority
4. Program counter
5. Memory pointers
6. Context data
7. I/O status information
8. Accounting information

This information is stored in a data structure, typically called a **process control block**, that is created and managed by the OS. It contains sufficient information so that it is possible to interrupt a running process and later resume execution as if the interruption had not occurred.

## Process location

The OS must know about a process's location and its attributes. The collection of program, data, stack and attributes is referred to as the **process image**.

The location of a process image will depend on the memory management scheme being used. The process image is maintained as a contiguous block of memory.

> **[Corrected]** A contiguous block is only the simplest case. With paging or segmentation, the process image can be spread over several blocks.

This block is maintained in secondary memory, usually disk. So that the OS can manage the process, at least a small portion of its image must be maintained in main memory. To execute the process, the entire process image must be loaded into main memory or at least virtual memory. Thus the OS needs to know the location of each process on disk and, for each such process that is in main memory, its location in main memory.

For this, the OS maintains process tables. There is a primary process table with one entry for each process. Each entry contains, at least, a pointer to a process image.

## Process attributes

The information required by the OS for each process falls into three groups.

### Process identification

Each process is assigned a unique numeric identifier, which may simply be an index into the primary process table. The identifiers in a PCB include the following:

1. Identifier of the process
2. Identifier of the process that created the current process
3. User identifier

### Process state information

It consists of the contents of processor registers. It includes details of:

1. User-visible registers
2. Control and status registers
3. Stack pointers

### Process control information

It consists of the additional information needed by the OS to control and coordinate the various active processes. It includes the following:

1. Scheduling and state information
2. Data structuring
3. Interprocess communication
4. Process privileges
5. Memory management
6. Resource ownership and utilization

## Key facts

- Process image = program + data + stack + attributes.
- The PCB lets the OS interrupt a process and resume it later.
- PCB attributes fall into identification, state information and control information.

## Commonly confused

- **[Added] Program and process:** a program is a passive file. A process is that program in execution, and one program can have several processes.
- **Process state and process state information:** the state (such as ready) is scheduling information. Process state information means the contents of the processor registers.

## Prerequisites

None.
