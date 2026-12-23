---
title: CPU Scheduling Basics
subject: os
topic: cpu-scheduling
source: operating systems.pdf
source_pages: [40]
printed_pages: ["7.41"]
status: in_review
---

# CPU Scheduling Basics

## Objectives of CPU scheduling

1. The objective of a multiprogrammed OS is to maximize CPU utilization by having some process running at all times.
2. The objective of a time-shared OS is to switch the CPU among processes so frequently that the users can interact with each program while it is executing.
3. When there is more than one process ready to execute with the processor, a selection decision needs to be made to pick a process for execution from among the ready processes. This activity is called **process scheduling**.

## Scheduling queues

**Scheduling queue:** It maintains information of all ready processes for CPU devices. It is maintained as a linked list.

> **[Corrected]** The definition above fits only the ready queue. Scheduling queues in general hold processes in different situations, as the three types below show.

### Types of scheduling queue

1. **Job queue:** It consists of all processes in the system.
2. **Ready queue:** It consists of all processes that are residing in the main memory and are ready but waiting to execute on the CPU.
3. **Device queue:** It consists of processes waiting for a particular I/O device. Each device has its own queue.

## Process CPU–I/O burst cycle

The execution of a process consists of CPU bursts and I/O bursts. The execution of a process starts with a CPU burst, followed by an I/O burst, and the two are executed alternately.

The alternating sequence of CPU and I/O bursts is shown below:

| Activity | Burst |
| --- | --- |
| Read a, Inc a, Read x | CPU burst |
| I/O waiting | I/O burst |
| Dec x, Store x | CPU burst |
| I/O waiting | I/O burst |
| ... | ... |

There should be a proper balance between CPU-bound processes and I/O-bound processes in a schedule.

> **[Added]** A CPU-bound process has a few long CPU bursts. An I/O-bound process has many short CPU bursts. If all processes are I/O bound, the ready queue is often empty. If all are CPU bound, the I/O devices sit idle.

## Scheduler

A process migrates between various scheduling queues throughout its lifetime. The process of selecting processes from the queues is carried out by the scheduler.

## Key facts

- Multiprogramming aims at CPU utilization. Time sharing aims at user interaction.
- The job queue holds all processes, the ready queue holds those in main memory waiting for the CPU, and each device has its own device queue.
- Process execution alternates between CPU bursts and I/O bursts.

## Commonly confused

- **[Added] Ready queue and device queue:** a process in the ready queue needs only the CPU. A process in a device queue is waiting for I/O and could not use the CPU even if it were free.

## Prerequisites

- **[Added]** Process states (new, ready, running, blocked, exit)
