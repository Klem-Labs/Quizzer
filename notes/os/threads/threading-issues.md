---
title: Threading Issues
subject: os
topic: threads
source: operating systems.pdf
source_pages: [9, 10, 11]
printed_pages: ["7.10", "7.11", "7.12"]
status: in_review
---

# Threading Issues

## fork() and exec() system calls

A `fork()` system call is used to create a separate, duplicate process. In UNIX, each process is identified by its process identifier, which is a unique integer.

The new process consists of a copy of the address space of the original process. This mechanism allows the parent process to communicate easily with its child process. Both processes continue execution at the instruction after the `fork()`, with one difference: the return code for the `fork()` is **zero for the new process**, whereas the **process identifier of the child is returned to the parent**.

> **[Added]** If `fork()` fails, it returns a negative value to the parent and no child is created. After $n$ consecutive `fork()` calls with no branching on the return value, there are $2^n$ processes, of which $2^n - 1$ are new.

The `exec()` system call is used after a `fork()` system call by one of the two processes to replace the process's memory space with a new program.

### fork() and exec() with threads

If one thread in a program calls `fork()`, then UNIX has two alternatives:

1. Duplicate all the threads.
2. Duplicate only the thread that invoked the `fork()` system call.

If a thread invokes the `exec()` system call, the program specified in the parameter to `exec()` will replace the entire process, including all threads.

> **[Added]** If `exec()` is called immediately after `fork()`, duplicating only the calling thread is enough, since the whole process is about to be replaced.

### Worked C examples: `fork()` and `exec()`

> **[Added]** `fork()` is **not** recursive. It duplicates the calling process's address space and returns **twice** — once in the parent (child's PID, `> 0`) and once in the child (`0`) — resuming at the **very next instruction** right after `fork()`, never restarting `main()` from the top.

#### 1. Single `fork()` (returns twice, does not restart `main()`)

```c
#include <stdio.h>
#include <unistd.h>

int main(void) {
    printf("before fork (PID=%d)\n", getpid());

    pid_t pid = fork();

    if (pid < 0) {
        perror("fork failed");
        return 1;
    } else if (pid == 0) {
        printf("after fork: child  (PID=%d, PPID=%d, pid=%d)\n",
               getpid(), getppid(), pid);
    } else {
        printf("after fork: parent (PID=%d, child=%d)\n",
               getpid(), pid);
    }
    return 0;
}
```

Sample output (`before fork` prints **once**; `after fork` prints **twice**, order between parent and child is non-deterministic):

```text
before fork (PID=100)
after fork: parent (PID=100, child=101)
after fork: child  (PID=101, PPID=100, pid=0)
```

#### 2. Consecutive `fork()` calls (`2^n` total processes)

Each unconditional `fork()` doubles the number of executing processes at that line, because both existing processes and newly cloned children continue to the next `fork()`.

```c
#include <stdio.h>
#include <unistd.h>

int main(void) {
    fork();   /* 2 processes exist after this line */
    fork();   /* 4 processes exist after this line */
    printf("hello (PID=%d)\n", getpid());
    return 0;
}
```

| Consecutive `fork()` calls ($n$) | Total processes ($2^n$) | New children created ($2^n - 1$) | Times `hello` prints |
| --- | --- | --- | --- |
| 1 | 2 | 1 | 2 |
| 2 | 4 | 3 | 4 |
| 3 | 8 | 7 | 8 |
| $n$ | $2^n$ | $2^n - 1$ | $2^n$ |

#### 3. `fork()` + `execvp()` (image replacement)

`execvp()` replaces the **entire** calling process image (code, data, stack, heap) with the new program while keeping the same PID. Any code after `execvp()` runs **only if `execvp()` fails**.

```c
#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void) {
    pid_t pid = fork();

    if (pid < 0) {
        perror("fork failed");
        return 1;
    } else if (pid == 0) {
        char *args[] = {"ls", "-l", NULL};
        execvp("ls", args);
        /* Reached only if execvp() fails */
        perror("execvp failed");
        return 1;
    } else {
        wait(NULL);   /* wait for child running ls to finish */
        printf("parent: child finished\n");
    }
    return 0;
}
```

## Cancellation

**Thread cancellation** is the task of terminating a thread before it has completed. A thread that is to be cancelled is often referred to as the **target thread**. Cancellation of a thread may occur in two different scenarios:

1. **Asynchronous cancellation:** One thread immediately terminates the target thread.
2. **Deferred cancellation:** The target thread periodically checks whether it should terminate, allowing it an opportunity to terminate itself in an orderly fashion.

## Thread synchronization

All of the threads of a process share the same address space and other resources, such as open files. Any alteration of a resource by one thread affects the environment of the other threads in the same process. So, a synchronization mechanism is required to coordinate the activities of all the threads within a process.

The techniques used for thread synchronization are the same as process synchronization techniques.

## Key facts

- `fork()` returns 0 to the child and the child's process identifier to the parent.
- `exec()` replaces the entire process, including all its threads.
- Deferred cancellation lets the target thread end in an orderly way.

## Commonly confused

- **fork() and exec():** `fork()` creates a new process. `exec()` creates none; it replaces the program in the existing process.

## Prerequisites

- [Threads and Multithreading](./thread-basics.md)
