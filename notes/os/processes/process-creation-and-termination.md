---
title: Process Creation and Termination
subject: os
topic: processes
source: operating systems.pdf
source_pages: [4, 7]
printed_pages: ["7.5", "7.8"]
status: in_review
---

# Process Creation and Termination

## Process creation

When a new process is to be added to those currently being managed, the OS builds the data structures that are used to manage the process and allocates address space in main memory to the process.

### Events that lead to process creation

1. New batch job
2. Interactive logon
3. Created by OS to provide a service
4. Spawned by existing process

When the OS creates a process at the explicit request of another process, the action is referred to as **process spawning**. When one process spawns another, the former is referred to as the **parent process** and the spawned process is referred to as the **child process**.

### Steps in process creation

If the OS decides to create a process, it proceeds as follows:

1. Assign a unique process identifier to the new process.
2. Allocate space for the process.
3. Initialize the PCB.
4. Set the appropriate linkages.
5. Create or expand other data structures.

> **[Corrected]** The source says "If the OS decides to create a table". The heading and steps are about creating a process.

## Process termination

The following are the reasons for process termination:

1. **Normal completion:** Process executes an OS service call to indicate its completion.
2. **Time limit exceeded:** The process has run longer than the specified total time limit.
3. **Memory unavailable:** The process requires more memory than the system can provide.
4. **Bounds violation:** The process tries to access a memory location that it is not allowed to access.
5. **Protection error:** The process attempts to use a resource that it is not allowed to access.
6. **Arithmetic error:** The process tries a prohibited computation.
7. **Time overrun:** The process has waited longer than a specified maximum for a certain event to occur.
8. **I/O failure:** Error occurs during input or output.
9. **Invalid instruction:** The process attempts to execute a non-existent instruction.
10. **Privileged instruction:** The process attempts to use an instruction reserved for the OS.
11. **Data misuse:** A piece of data is of the wrong type or is not initialized.
12. **Operator or OS intervention.**
13. **Parent termination.**
14. **Parent request.**

## Worked example: `fork()`, `wait()`, zombie and orphan

> **[Added]** In UNIX, a parent calls `wait()` to collect its child's exit status and reap its PCB entry.

```c
#include <stdio.h>
#include <stdlib.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void) {
    pid_t pid = fork();

    if (pid < 0) {
        perror("fork failed");
        return 1;
    } else if (pid == 0) {
        printf("child  (PID=%d, PPID=%d) running\n", getpid(), getppid());
        exit(42);   /* becomes a zombie until parent calls wait() */
    } else {
        int status = 0;
        pid_t reaped = wait(&status);   /* blocks until child exits */
        if (WIFEXITED(status)) {
            printf("parent reaped child PID=%d with exit code %d\n",
                   reaped, WEXITSTATUS(status));
        }
    }
    return 0;
}
```

| State | How it happens | What remains / happens |
| --- | --- | --- |
| **Zombie** | Child exits before parent calls `wait()` | Child's memory is freed, but its PCB entry stays in the process table to hold the exit status until reaped |
| **Orphan** | Parent exits while child is still running | Child is adopted by `init` / PID 1 (or a subreaper), which calls `wait()` when the child later exits |

## Key facts

- Four events lead to process creation: new batch job, interactive logon, OS service and spawning.
- The process identifier is assigned first, before space is allocated.

## Commonly confused

- **Time limit exceeded and time overrun:** the first is running for too long. The second is waiting for too long.
- **Bounds violation and protection error:** the first concerns a memory location. The second concerns a resource, such as a file.
- **Invalid instruction and privileged instruction:** the first does not exist. The second exists but is reserved for the OS.

## Prerequisites

- [Processes and the Process Control Block](./process-and-pcb.md)
