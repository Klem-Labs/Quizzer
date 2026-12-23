---
title: Hardware Support for Mutual Exclusion
subject: os
topic: synchronization
source: operating systems.pdf
source_pages: [19, 20]
printed_pages: ["7.20", "7.21"]
status: in_review
---

# Hardware Support for Mutual Exclusion

Hardware support for mutual exclusion uses one of the following techniques:

1. Interrupt disabling
2. Special machine instructions
   - Compare and swap instructions
   - Exchange instructions

## Interrupt disabling

To provide mutual exclusion, it is sufficient (on a uniprocessor) to prevent a process from being interrupted. A process can enforce mutual exclusion in the following way:

```c
while (true)
{
    /* disable interrupts */;
    /* critical section */;
    /* enable interrupts */;
    /* remainder */;
}
```

Here, the critical section is not interrupted, so mutual exclusion is guaranteed.

### Problems with interrupt disabling

- The efficiency of execution could be noticeably degraded, because the processor is limited in its ability to interleave processes.
- Interrupt disabling does not work in a multiprocessor architecture.

## Special machine instructions

"Access to a memory location excludes any other access to that same location." On the basis of this principle, special machine instructions provide mutual exclusion.

> **[Added]** Each of the instructions below is carried out atomically by the hardware. The C code only describes its effect.

### Compare and swap instruction

```c
int compare_and_swap(int *word, int testval, int newval)
{
    int oldval;
    oldval = *word;
    if (oldval == testval)
        *word = newval;
    return oldval;
}
```

The compare and swap instruction checks a memory location (`*word`) against a test value. If the current value is the test value, it is replaced with the new value. The old value is always returned.

Mutual exclusion using compare and swap:

```c
const int n = /* number of processes */;
int S;
void P(int i)
{
    while (true)
    {
        while (compare_and_swap(&S, 0, 1) == 1)
            /* do nothing */;
        /* critical section */;
        S = 0;
        /* remainder */;
    }
}
void main()
{
    S = 0;
    begin(P(1), P(2), ..., P(n));
}
```

- The shared variable `S` is initialized to 0. The only process that may enter its critical section is one that finds `S` equal to 0.
- All other processes attempting to enter their critical sections go into a busy waiting mode.
- When a process leaves its critical section, it sets `S` to 0. Then one of the waiting processes will get access to enter its critical section.

**Busy waiting** or **spin waiting** is a technique in which a process can do nothing but continue to execute an instruction or set of instructions that tests the appropriate variable to gain entrance.

### Exchange instruction

```c
void exchange(int *reg, int *mem)
{
    int temp;
    temp = *mem;
    *mem = *reg;
    *reg = temp;
}
```

Mutual exclusion using exchange:

```c
const int n = /* number of processes */;
int S;
void P(int i)
{
    int ki;
    while (true)
    {
        ki = 1;
        do
            exchange(&ki, &S);
        while (ki != 0);
        /* critical section */;
        S = 0;
        /* remainder */;
    }
}
void main()
{
    S = 0;
    begin(P(1), P(2), ..., P(n));
}
```

The shared variable `S` is initialized to 0. Each process uses a local variable `ki` that is set to 1. The only process that may enter its critical section is one that finds `S` equal to 0. It excludes all other processes from the critical section by setting `S` to 1. When a process leaves its critical section, it resets `S` to 0, allowing another process into its critical section.

> **[Corrected]** Two changes were made to the source code.
>
> 1. The source sets `ki = 1` only once, before the outer loop. After a process's first critical section `ki` is 0, so its next exchange could write 0 into `S` while another process is inside, breaking mutual exclusion. `ki` must be set to 1 before every attempt.
> 2. The source passes `S`, `reg` and `mem` by value. They must be addresses for the shared variable to change.

## Advantages of the machine instruction approach

1. Applicable to any number of processes on either a single processor or multiple processors sharing the main memory.
2. Simple and easy to verify.
3. Can be used to support multiple critical sections.

## Disadvantages

1. Busy waiting
2. Starvation is possible
3. Deadlock is possible

> **[Added]** Deadlock example: on a uniprocessor with priorities, a low priority process holds the critical section and is pre-empted by a high priority process that then spins for it. The low priority process never runs to release it.

## Key facts

- Compare and swap always returns the old value.
- Disabling interrupts works only on a uniprocessor.
- Special machine instructions work on multiprocessors but use busy waiting.

## Commonly confused

- **Busy waiting and blocking:** a busy waiting process keeps using the CPU. A blocked process does not.

## Prerequisites

- [Critical Section and Mutual Exclusion](./critical-section.md)
