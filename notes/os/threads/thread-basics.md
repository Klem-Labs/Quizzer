---
title: Threads and Multithreading
subject: os
topic: threads
source: operating systems.pdf
source_pages: [8, 9]
printed_pages: ["7.9", "7.10"]
status: in_review
---

# Threads and Multithreading

A **thread** is a basic unit of CPU utilization. It comprises a thread ID, a program counter, a register set and a stack.

## Multithreading

It refers to the ability of an OS to support multiple, concurrent paths of execution within a single process.

The threads which belong to the same process can share their:

1. Code section
2. Data section
3. Other OS resources

If a process has multiple threads of control, it can perform more than one task at a time.

![(a) A single-threaded process with a PCB, user address space, user stack and kernel stack. (b) A multithreaded process with one PCB and user address space, and a thread control block, user stack and kernel stack for each thread](./assets/single-and-multithreaded-process.svg)

### What each thread has

1. Thread execution state.
2. Saved thread context when not running.
3. An execution stack.
4. Some per-thread static storage for local variables.
5. Access to the memory and resources of its process, shared with all other threads in that process.

All the threads of a process share the state and resources of that process.

## Combinations of threads and processes

An OS, based on its design, will be in one of the following manners:

![Four combinations of one or multiple processes with one or multiple threads per process](./assets/threads-and-processes.svg)

| | One thread per process | Multiple threads per process |
| --- | --- | --- |
| **One process** | MS-DOS | Java runtime environment |
| **Multiple processes** | Variants of UNIX | Windows |

## Benefits of multithreaded programming

1. **Responsiveness:** Multithreading an interactive application may allow a program to continue running even if part of it is blocked or is performing a lengthy operation, thereby increasing responsiveness to the user.
2. **Resource sharing:** Threads share the memory and the resources of the process to which they belong by default.
3. **Economy:** It is economical to create a new thread in an existing process than to create a brand-new process. It takes less time to context switch between two threads of the same process than to switch between processes. Also the time to terminate a thread is less than process termination.
4. **Scalability:** Multithreading on a multi-CPU machine increases parallelism.

### Applications that benefit from threads

- As threads take advantage of multiple processors, image processing, which can be done in parallel, will execute in threads.
- Animation rendering is another thread application, where each frame can be rendered in parallel, as each one is independent of the others.
- GUI programming will execute at least two threads when it is processing a large number of files.

### Drawbacks and applications that cannot benefit

- If the kernel is single threaded, a system call of one thread will block the whole process, and the CPU will be idle during the blocking period.
- Security: it is possible that a thread can overwrite the stack of another thread, as they were meant to cooperate on a single task.
- Applications that are developed using PHP do not support multithreading at the server side.

> **[Added]** The first point applies to user-level threads on a single-threaded kernel. The CPU is idle only if no other process is ready. The PHP point describes typical PHP use and is not a general rule about threads.

## Thread states and operations

The key states for threads are **running**, **ready** and **blocked**.

There are four basic thread operations associated with a change in thread state:

1. **Spawn:** When a new process is spawned, a thread for that process is also spawned. Also, a thread within a process may spawn another thread within the same process.
2. **Block:** When a thread needs to wait for an event, it will block. Then the processor may turn to the execution of another ready thread in the same or a different process.
3. **Unblock:** When an event for which a thread is blocked occurs, the thread is moved to the Ready queue.
4. **Finish:** When a thread completes, its register context and stacks are deallocated.

## Multithreading on a uni-processor

On a uni-processor, multiprogramming enables the interleaving of multiple threads within multiple processes. For example, consider the execution of three threads A, B, C in two processes on a single processor which are interleaved.

![Timeline of threads A and B of process 1 and thread C of process 2 moving between running, ready and blocked](./assets/multithreading-on-uniprocessor.svg)

Execution passes from one thread to another, either when the currently running thread is blocked or its time slice is exhausted.

> **[Corrected]** In the source figure, thread A's second blank bar is drawn as "blocked" but should be "running": A's request has completed, and A runs until its time quantum expires. C's running bar should start only after that, since one processor runs one thread at a time.

## Resources used in thread and process creation

- **Process:** It is heavyweight. When it is created, a new address space is required, which includes stack, heap and data sections, etc. Interprocess communication is expensive.
- **Thread:** It is a lightweight process. It doesn't require new resources, as it will share the process resources to which it belongs. The major benefit of this is that several threads belong to the same activity and can run under the same address space.

> **[Corrected]** The source says "If a process shares the memory, then the IPC is expensive". Communication between processes is expensive because they do **not** share memory by default.

## Worked example: shared memory vs private stack (`pthreads`)

> **[Added]** Threads inside one process share global and heap memory, but each thread gets its own call stack and local variables.

```c
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>

int shared_global = 10;   /* shared by all threads */

typedef struct {
    int id;
    int *heap_val;        /* points to shared heap memory */
} thread_arg_t;

void *worker(void *arg) {
    thread_arg_t *t = (thread_arg_t *)arg;
    int private_local = t->id * 100;   /* private on this thread's stack */

    shared_global += 1;       /* race condition if unsynchronized! */
    *(t->heap_val) += 10;

    printf("T%d: &private_local=%p (val=%d), &shared_global=%p\n",
           t->id, (void *)&private_local, private_local, (void *)&shared_global);
    return NULL;
}

int main(void) {
    int *shared_heap = malloc(sizeof(int));
    if (!shared_heap) return 1;
    *shared_heap = 0;

    pthread_t th1, th2;
    thread_arg_t a1 = {1, shared_heap};
    thread_arg_t a2 = {2, shared_heap};

    pthread_create(&th1, NULL, worker, &a1);
    pthread_create(&th2, NULL, worker, &a2);
    pthread_join(th1, NULL);
    pthread_join(th2, NULL);

    printf("after join: shared_global=%d, *shared_heap=%d\n",
           shared_global, *shared_heap);
    free(shared_heap);
    return 0;
}
```

Both threads print the **same** address for `shared_global` (and modify the same `*shared_heap`), while each prints a **different** stack address for `private_local`. Because `shared_global` and `*shared_heap` are updated without a mutex here, concurrent increments can lose updates (a race condition).

## Key facts

- Each thread has its own thread ID, program counter, register set and stack.
- Threads of one process share its code, data and OS resources. **[Added]** They also share the heap.
- Threads are faster than processes to create, terminate and switch between.

## Commonly confused

- **Shared and private parts:** code, data and open files are shared. The program counter, registers and stack are private to each thread.
- **[Added] Thread suspension:** threads have no suspend state of their own, because swapping out a process swaps out all its threads.

## Prerequisites

- [Processes and the Process Control Block](../processes/process-and-pcb.md)
- [Process States](../processes/process-states.md)
