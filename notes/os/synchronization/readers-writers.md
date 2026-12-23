---
title: Readers/Writers Problem
subject: os
topic: synchronization
source: operating systems.pdf
source_pages: [23]
printed_pages: ["7.24"]
status: in_review
---

# Readers/Writers Problem

## The problem

1. A reader reads data.
2. A writer writes data.
3. Data is shared among a number of processes.
4. Multiple readers may read the data simultaneously, that is, concurrently.
5. Only one writer can write the data at any time, and no reader should be present.
6. A reader and a writer cannot access the data simultaneously.

The table shows whether any two can be in the critical section simultaneously:

| | Reader | Writer |
| --- | --- | --- |
| **Reader** | OK | NO |
| **Writer** | NO | NO |

## Solution 1: readers have priority

If a reader is in the CS, any number of readers can enter irrespective of any writer waiting to enter the critical section.

Writer:

```c
while (true)
{
    semwait(S);
    writeunit();
    semsignal(S);
}
```

Reader:

```c
while (true)
{
    semwait(x);
    Num = Num + 1;
    if (Num == 1)
        semwait(S);
    semsignal(x);
    readunit();
    semwait(x);
    Num = Num - 1;
    if (Num == 0)
        semsignal(S);
    semsignal(x);
}
```

- Semaphore `S` is used to enforce mutual exclusion.
- Semaphore `x` is used to assure that `Num` is updated properly.

> **[Added]** `Num` is the number of readers currently reading, initially 0. Both semaphores start at 1. The first reader locks out writers, and the last reader lets them in. Writers can starve if readers keep arriving.

## Solution 2: writers have priority

If a writer wants the critical section, the writer enters it as soon as the critical section is available.

> **[Added]** Once a writer is waiting, no new readers are admitted. Readers can therefore starve. The source gives no code for this version.

## Key facts

- Many readers may read together. A writer needs exclusive access.
- Only the first and last readers operate on `S`.

## Commonly confused

- **S and x:** `S` protects the data. `x` protects only the counter `Num`.
- **[Added] Who starves:** writers can starve when readers have priority, and readers can starve when writers have priority.

## Prerequisites

- [Semaphores](./semaphores.md)
