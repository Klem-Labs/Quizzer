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

## One kernel, many processes and threads

**[Added]** A running OS normally has **one kernel instance**, but the kernel is **not a single-threaded process** that serves one caller at a time. It is privileged code and shared data structures that multiple CPU cores can execute concurrently.

- **User space:** ordinary processes and their threads run here without direct hardware privileges.
- **Kernel space:** privileged OS code handles scheduling, memory, files, networking, and device I/O.
- **Mode switch, not a process switch:** when a thread calls `printf()` → `write()`, the CPU switches to kernel mode and executes kernel code *on behalf of that thread*, then returns to user mode.
- **Concurrency inside the kernel:** Core 1 can run a system call for one thread while Core 2 runs a system call for another. The kernel guards shared structures with spinlocks, mutexes, semaphores, and atomic operations.

So one kernel instance never implies a single global execution path.

## User-level threads (ULTs)

All thread management is done by the application. The kernel is not aware of the existence of threads. Thread creation and scheduling are done in user space. User-level threads are fast to create and manage. A user-level library provides support for creating, managing and scheduling threads. In a single-threaded kernel, a blocking system call from a user-level thread will block the entire process, even if other threads are ready to run.

![Pure user-level threads: several threads in user space go through a thread library to a single process in kernel space](./assets/user-level-threads.svg)

> **[Added]** **Many-to-one mapping ($M{:}1$):** all ULTs in a process share a single underlying kernel-level thread (KLT). Blocking is **not global** across the OS — it stalls only the ULTs sharing that blocked KLT:
>
> | Event | Effect |
> | --- | --- |
> | `ULT 1` in Process A blocks | Other ULTs sharing A's KLT cannot run |
> | Process A's KLT blocks | Process B still runs normally on the kernel |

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

> **[Added]** **One-to-one mapping ($1{:}1$):** each application thread has its own KLT that the kernel schedules independently. Multiple processes and their KLTs share the same kernel instance simultaneously:
>
> | Process | Thread (KLT) | Action | Result |
> | --- | --- | --- | --- |
> | A (e.g. Chrome) | `A1` | Reads a file | `A1` blocks for I/O |
> | A | `A2`, `A3` | Compute / UI | Keep running on other cores or time slices |
> | B (e.g. Spotify) | `B1` | Decodes audio | Keeps running |
> | B | `B2` | Reads audio data | Only `B2` blocks |

### Advantages of KLTs

1. The kernel can simultaneously schedule multiple threads from the same process on multiple processors.
2. If one thread in a process is blocked, the kernel can schedule another thread of the same process.
3. Kernel routines themselves can be multithreaded.

### Disadvantage of KLTs

The transfer of control from one thread to another within the same process requires a mode switch to the kernel.

## Combined approach

![Combined approach: user-level threads map through a thread library to a number of kernel-level threads, and some map directly to one](./assets/combined-threads.svg)

In the combined approach, multiple threads within the same application can run in parallel on multiple processors and a blocking system call need not block the entire process.

> **[Added]** **Many-to-many mapping ($M{:}N$):** a user-level library multiplexes many ULTs across a smaller pool of KLTs. If a ULT blocks one KLT, only the ULTs bound to that KLT stall; the process's other KLTs keep running.

## Comparison

| | User-level threads | Kernel-level threads | Combined (hybrid) |
| --- | --- | --- | --- |
| Mapping (ULT : KLT) | Many-to-one ($M{:}1$) | One-to-one ($1{:}1$) | Many-to-many ($M{:}N$) |
| Managed by | Application, through a thread library | Kernel | Both |
| Kernel aware of individual ULTs | No | Yes | No |
| Creation and management | Fast | Slower | Cheap for ULTs |
| Switching between threads | No mode switch | Needs a mode switch | Fast within a KLT |
| One thread makes a blocking call | Blocks all ULTs sharing that KLT | Only that thread blocks | Blocks only ULTs sharing that KLT |
| Can use multiple processors | No (with one KLT) | Yes | Yes (across its KLTs) |

## Relationship between threads and processes

| Threads : processes | Description | Example |
| --- | --- | --- |
| One-to-one | Each thread of execution is a unique process with its own address space and resources. | Traditional UNIX |
| Many-to-one | A process defines an address space and dynamic resource ownership. Multiple threads may be created and executed within that process. | Windows NT, Solaris, Linux |
| One-to-many | A thread may migrate from one process environment to another. This allows a thread to be easily moved among distinct systems. | Emerald |
| Many-to-many | It combines the attributes of M:1 and 1:M cases. | TRIX |

## Key facts

- **[Added]** One kernel instance is privileged code executed concurrently by multiple CPU cores, not a single-threaded process.
- **[Added]** A system call is a mode switch executed on behalf of the calling thread, not a switch to a separate kernel process.
- The kernel does not know about user-level threads.
- A blocking call by one ULT blocks its whole process (all ULTs sharing that KLT), not other processes. This is not so with KLTs.
- Switching between KLTs of the same process needs a mode switch.

## Commonly confused

- **[Added] Two uses of "many-to-one":** the table above relates threads to **processes**. Multithreading models use the same names to relate user threads to **kernel threads**, where many-to-one means all user threads share one kernel thread. Linux is many-to-one in the first sense but one-to-one in the second.
- **[Added] KLTs vs. internal kernel threads:** a **KLT** is an application thread the kernel knows about and schedules. An **internal kernel thread** runs OS background work with no user address space (e.g., Linux `kworker`, `kswapd`, `ksoftirqd`).
- **[Added] One kernel vs. blocking the whole OS:** a blocking syscall in one process blocks only the calling KLT (and any ULTs sharing it), never unrelated processes.

## Prerequisites

- [Threads and Multithreading](./thread-basics.md)
