---
title: Critical Section and Mutual Exclusion
subject: os
topic: synchronization
source: operating systems.pdf
source_pages: [18]
printed_pages: ["7.19"]
status: in_review
---

# Critical Section and Mutual Exclusion

## Critical section

1. A **critical section** is a section of code or set of operations in which a process may be changing shared variables, updating a common file or a table, etc.
2. For processes that execute concurrently, execution of the critical section should be made atomic. Atomic means that an operation in the critical section should happen either in its entirety or not at all.
3. The critical section of a process should not be executed concurrently with the critical section of another process.
4. To avoid a race condition, we must have the following: "if one process is in its critical section, other competing processes must be excluded from entering their critical sections, that is, a process must enter the critical section in a mutually exclusive way". This is called the **problem of mutual exclusion**. A region of code that reads shared data also needs to make sure an update is not in progress, so that it gets a consistent view.
5. We need to provide mutual exclusion for a critical section.

## Requirements for a critical section solution

1. **Mutual exclusion:** No two contending processes should be simultaneously executing inside their critical sections.
2. **Progress:** If no process is executing in its critical section and there exist some processes that wish to enter their critical sections, then only those processes that are not executing in their **remainder sections** can participate in the decision of which will enter its critical section next, and this selection cannot be postponed indefinitely.
3. **Bounded waiting:** No process should have to wait forever to enter its critical section.
4. **No assumption:** No assumption should be made about the relative speed and properties of contending processes.

> **[Corrected]** For progress, the source says "not executing in the critical section". The standard condition is "not executing in their remainder sections".
>
> **[Added]** Bounded waiting is defined more precisely as a limit on how many times other processes may enter their critical sections after a process has asked to enter and before it is allowed in.

## Mutual exclusion

1. Only one process at a time can be updating shared objects.
2. Successful use of concurrency among processes requires the ability to define critical sections and enforce mutual exclusion.
3. Mutual exclusion in the use of a shared resource is provided by making its access mutually exclusive among the processes that share the resource.

Any facility that provides mutual exclusion should meet the following requirements:

1. No assumption is made regarding the relative speed of the processes.
2. A process is in its critical section for a finite time only.
3. Only one process is allowed in the critical section.
4. A process requesting access to a critical section should not wait indefinitely.
5. A process waiting to enter a critical section cannot be blocking a process in a critical section or any other process.

## Ways to provide mutual exclusion

1. **Software approach:** This approach leaves the mutual exclusion responsibility with the processes that wish to execute concurrently. This approach is prone to high processing overhead and bugs.
2. **Hardware support:** Use special-purpose machine instructions. This approach involves less overhead.
3. **Support within the OS or a programming language:** Such techniques are:
   - Semaphores
   - Monitors
   - Message passing

## Worked example: Peterson's solution (2 processes)

> **[Added]** Peterson's algorithm is the classic software-only solution for two processes ($i \in \{0, 1\}$, other process $j = 1 - i$). It satisfies mutual exclusion, progress, and bounded waiting under sequential consistency.

```c
#include <stdbool.h>

volatile bool flag[2] = {false, false};  /* flag[i]: process i wants to enter */
volatile int turn = 0;                   /* whose turn if both want to enter */

void enter_cs(int i) {
    int j = 1 - i;
    flag[i] = true;                      /* announce intent */
    turn = j;                            /* politely yield priority to j */
    while (flag[j] && turn == j) {
        /* busy wait */
    }
}

void leave_cs(int i) {
    flag[i] = false;
}
```

- **Mutual exclusion:** If both set `flag[i] = true`, `turn` can hold only one value (`0` or `1`), so only one process exits the `while` loop.
- **Progress & bounded waiting:** Once process `j` finishes, it sets `flag[j] = false`, unblocking `i`. Even if `j` immediately re-enters, it writes `turn = i`, letting `i` go next (at most one turn wait).
- **Modern CPU caveat:** Modern compilers and processors reorder independent loads/stores (e.g., reading `flag[j]` before `flag[i] = true` becomes visible to another core). In real C code, `flag` and `turn` require memory barriers or C11 `_Atomic` operations with sequential consistency — plain `volatile` is **not** enough.

## Key facts

- The three classic requirements are mutual exclusion, progress and bounded waiting.
- The software approach has the highest overhead and is prone to bugs.

## Commonly confused

- **Progress and bounded waiting:** progress means that some waiting process gets in when the section is free. Bounded waiting means that each particular process gets in eventually. A solution can satisfy progress and still starve one process.

## Prerequisites

- [Concurrency and Race Conditions](./concurrency-and-race-conditions.md)
