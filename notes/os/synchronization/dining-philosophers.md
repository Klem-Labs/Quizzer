---
title: Dining Philosophers Problem
subject: os
topic: synchronization
source: operating systems.pdf
source_pages: [23, 39, 40]
printed_pages: ["7.24", "7.40", "7.41"]
status: in_review
---

# Dining Philosophers Problem

## The problem

N philosophers are sitting around a dining table. There are N plates placed on the table such that each plate is in front of a philosopher, and N forks placed between the plates. There is a bowl of noodles placed at the centre of the table.

- Whenever a philosopher feels hungry, they try to pick up two forks, which are shared with their nearest neighbours.
- If any of the neighbours happens to be eating at the time, the philosopher has to wait.
- Whenever a hungry philosopher gets two forks, they pour noodles into their plate.
- After finishing, the philosopher places the forks back onto the table and starts thinking. Now the forks are available for the neighbours.

## Simple solution (can deadlock)

```c
#define N 5                       /* number of philosophers */
void philosopher(int i)           /* philosopher number, from 0 to 4 */
{
    while (true)
    {
        think();                  /* philosopher is thinking */
        take_fork(i);             /* take left fork */
        take_fork((i + 1) % N);   /* take right fork; % is modulo operator */
        eat();
        put_fork(i);              /* put left fork back on the table */
        put_fork((i + 1) % N);    /* put right fork back on the table */
    }
}
```

> **[Corrected]** The source prints `put_fork()` with no argument for the left fork. It should be `put_fork(i)`.

1. This solution can lead to deadlock.
2. If everyone picks up the left fork, everyone waits indefinitely for the right fork.

## Semaphore solution (can deadlock)

```c
semaphore fork[5] = {1};          /* every fork is initialized to 1 */
int i;
void philosopher(int i)
{
    while (true)
    {
        think();
        wait(fork[i]);
        wait(fork[(i + 1) mod 5]);
        eat();
        signal(fork[(i + 1) mod 5]);
        signal(fork[i]);
    }
}
void main()
{
    begin(philosopher(0), philosopher(1), philosopher(2), philosopher(3), philosopher(4));
}
```

Here, each philosopher picks up first the fork on the left and then the fork on the right. After the philosopher is finished eating, the two forks are placed on the table. But this solution leads to deadlock if all of the philosophers are hungry at the same time: they all sit down, they all pick up the fork on their left and they all reach out for the other fork, which is not there.

## Deadlock-free solution

A semaphore `room` allows at most four philosophers to sit at the table at once:

```c
semaphore fork[5] = {1};          /* every fork is initialized to 1 */
semaphore room = {4};
int i;
void philosopher(int i)
{
    while (true)
    {
        think();
        wait(room);
        wait(fork[i]);
        wait(fork[(i + 1) mod 5]);
        eat();
        signal(fork[(i + 1) mod 5]);
        signal(fork[i]);
        signal(room);
    }
}
void main()
{
    begin(philosopher(0), philosopher(1), philosopher(2), philosopher(3), philosopher(4));
}
```

This solution is free from deadlock and starvation.

> **[Added]** With at most four philosophers competing for five forks, at least one can always get both forks, so there is no circular wait. Freedom from starvation also requires strong (FIFO) semaphores.

## Key facts

- Deadlock occurs when every philosopher holds the left fork and waits for the right one.
- Setting `room` to N − 1 prevents deadlock.
- **[Added]** Another fix is to make one philosopher pick up the right fork first, which breaks the circular wait.

## Commonly confused

- **[Added] Deadlock and starvation here:** in the deadlock, all philosophers wait forever. Starvation would be one philosopher never eating while others do.

## Prerequisites

- [Semaphores](./semaphores.md)
- [Deadlock Basics](../deadlocks/deadlock-basics.md)
