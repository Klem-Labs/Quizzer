---
title: User-Level and Kernel-Level Threads
subject: os
topic: threads
source: operating systems.pdf
source_pages: [9, 10]
printed_pages: ["7.10", "7.11"]
status: in_review
---

# User-Level and Kernel-Level Threads

## User-level threads (ULTs)

All thread management is done by the application. The kernel is not aware of the existence of threads. Thread creation and scheduling are done in user space. User-level threads are fast to create and manage. A user-level library provides support for creating, managing and scheduling threads. In a single-threaded kernel, a blocking system call from a user-level thread will block the entire process, even if other threads are ready to run.

![Pure user-level threads: several threads in user space go through a thread library to a single process in kernel space](./assets/user-level-threads.svg)

### Advantages of ULTs

1. ULT creation does not require kernel mode privileges.
2. ULT scheduling can be application specific.
3. ULTs can run on any OS.

### Disadvantages of ULTs

1. When a ULT executes a blocking system call, not only is that thread blocked, but also all of the threads within the process are blocked.
2. In a pure ULT strategy, a multithreaded application cannot take advantage of multiprocessing.

## Kernel-level threads (KLTs)

Kernel-level threads are supported directly by the OS. The creation, scheduling and management are done by the kernel in kernel space. They are slower to create and manage. In a multiprocessor, the kernel can schedule threads on different processors.

![Pure kernel-level threads: each user-level thread maps to its own kernel-level thread belonging to one process](./assets/kernel-level-threads.svg)

### Advantages of KLTs

1. The kernel can simultaneously schedule multiple threads from the same process on multiple processors.
2. If one thread in a process is blocked, the kernel can schedule another thread of the same process.
3. Kernel routines themselves can be multithreaded.

### Disadvantage of KLTs

The transfer of control from one thread to another within the same process requires a mode switch to the kernel.

## Combined approach

![Combined approach: user-level threads map through a thread library to a number of kernel-level threads, and some map directly to one](./assets/combined-threads.svg)

In the combined approach, multiple threads within the same application can run in parallel on multiple processors and a blocking system call need not block the entire process.

## Comparison

| | User-level threads | Kernel-level threads |
| --- | --- | --- |
| Managed by | Application, through a thread library | Kernel |
| Kernel aware of them | No | Yes |
| Creation and management | Fast | Slower |
| Switching between threads | No mode switch | Needs a mode switch |
| One thread makes a blocking call | Whole process blocks | Other threads can run |
| Can use multiple processors | No | Yes |

## Relationship between threads and processes

| Threads : processes | Description | Example |
| --- | --- | --- |
| One-to-one | Each thread of execution is a unique process with its own address space and resources. | Traditional UNIX |
| Many-to-one | A process defines an address space and dynamic resource ownership. Multiple threads may be created and executed within that process. | Windows NT, Solaris, Linux |
| One-to-many | A thread may migrate from one process environment to another. This allows a thread to be easily moved among distinct systems. | Emerald |
| Many-to-many | It combines the attributes of M:1 and 1:M cases. | TRIX |

## Key facts

- The kernel does not know about user-level threads.
- A blocking call by one ULT blocks its whole process. This is not so with KLTs.
- Switching between KLTs of the same process needs a mode switch.

## Commonly confused

- **[Added] Two uses of "many-to-one":** the table above relates threads to **processes**. Multithreading models use the same names to relate user threads to **kernel threads**, where many-to-one means all user threads share one kernel thread. Linux is many-to-one in the first sense but one-to-one in the second.

## Prerequisites

- [Threads and Multithreading](./thread-basics.md)
