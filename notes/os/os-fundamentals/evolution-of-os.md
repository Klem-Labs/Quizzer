---
title: Evolution and Types of Operating Systems
subject: os
topic: os-fundamentals
source: operating systems.pdf
source_pages: [3]
printed_pages: ["7.4"]
status: in_review
---

# Evolution and Types of Operating Systems

## Serial processing

With the earliest computers, the programmer interacted directly with the computer hardware. There was no OS. Programs in machine code were loaded via the input devices. This mode of operation is termed **serial processing**. Problems with this system are scheduling and setup time.

## Simple batch systems

- It requires the grouping up of similar jobs, which consist of programs, data and system commands.
- Users have no control over results of a program.
- Off-line debugging.

## Multiprogrammed batch systems

Because multiple programs are kept in execution together, it improves system throughput and resource utilization.

> **[Corrected]** The source gives "Windows XP, 98" as examples here. Those are interactive multitasking systems, not batch systems.

The source describes these related types of OS under the same heading:

- **Multitasking OS:** A running state of a program is called a process or a task. The concept of managing a multitude of simultaneously active programs, competing with each other for accessing the system resources, is called multitasking.
  - Serial multitasking or context switching is the simplest form of multitasking.
  - Example: Windows NT, Linux
- **Multiuser OS:** It is defined as a multiprogramming OS that supports simultaneous interaction with multiple users.
  - Example: Linux, Unix, a dedicated transaction processing system (viz., railway reservation system).
- **Multiprocessing OS:** The term multiprocessing means multiple CPUs performing more than one job at one time.

The term **multiprogramming** means a situation in which a single CPU divides its time between more than one job.

## Time sharing systems

In this kind of OS, the processor time is shared among multiple users. The CPU switches rapidly from one user to another; each user is given an impression that they have their own computer, while it is actually one computer shared among many users.

If there are $n$ users actively requesting service at one time, each user will only see on the average $1/n$ of the effective computer capacity, not counting OS overhead.

## Key facts

- Serial processing had no OS. Its problems were scheduling and setup time.
- Multiprogramming improves throughput and resource utilization.
- With $n$ active users, a time sharing system gives each about $1/n$ of the effective capacity.

## Commonly confused

- **Multiprogramming and multiprocessing:** multiprogramming shares one CPU between jobs. Multiprocessing uses multiple CPUs to run jobs at the same time.
- **[Added] Multiprogramming and time sharing:** multiprogramming aims to keep the CPU busy. Time sharing aims to give each user a quick response.

## Prerequisites

- [Operating System Roles and Services](./os-roles-and-services.md)
