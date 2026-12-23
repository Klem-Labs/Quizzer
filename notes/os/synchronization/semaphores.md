---
title: Semaphores
subject: os
topic: synchronization
source: operating systems.pdf
source_pages: [20, 21, 22, 23]
printed_pages: ["7.21", "7.22", "7.23", "7.24"]
status: in_review
---

# Semaphores

A **semaphore** is an integer value used for signalling among processes. There are two types:

1. Binary semaphore
2. Counting (or general) semaphore

## Counting semaphore

Three operations may be performed on a semaphore, all of which are atomic: initialize, decrement and increment.

1. The semaphore may be initialized to a non-negative integer value.
2. The **semwait** operation decrements the semaphore value. If the value becomes negative, then the process executing the semwait is blocked; otherwise the process continues execution.
3. The **semsignal** operation increments the semaphore value. If the resulting value is less than or equal to zero, then one of the processes blocked by a semwait operation, if any, is unblocked.

### Meaning of the value

- If the semaphore value is positive, that value gives the number of processes that can issue a wait and immediately continue to execute.
- If the semaphore value is negative, its magnitude is the number of processes waiting to be unblocked.

### Example with S = 3

Let five processes P1 to P5 try to execute a critical section based on the semaphore value S = 3.

| Operation | S after | Result |
| --- | --- | --- |
| Initially | 3 | |
| P1 semwait | 2 | 2 ≥ 0, P1 executes |
| P2 semwait | 1 | 1 ≥ 0, P2 executes |
| P3 semwait | 0 | 0 ≥ 0, P3 executes |
| P4 semwait | −1 | −1 < 0, P4 blocked |
| P5 semwait | −2 | −2 < 0, P5 blocked |

- Initially, S = 3 means that three processes at a time can issue a wait and continue execution.
- Whenever S becomes 0, the next process which executes a wait operation will be blocked. P4 is blocked as it operates on the semaphore when S = 0.
- S = −2 means two processes are waiting to be unblocked.

> **[Corrected]** The source prints "−1 ≥ 0" and "−2 ≥ 0" for P4 and P5. The values are less than 0, which is why these processes block.

### Definition of semwait and semsignal

```c
struct semaphore
{
    int semvalue;
    QueueType Queue;
};
void semwait(semaphore S)
{
    S.semvalue--;
    if (S.semvalue < 0)
    {
        /* place the process in S.Queue */;
        /* block this process */;
    }
}
void semsignal(semaphore S)
{
    S.semvalue++;
    if (S.semvalue <= 0)
    {
        /* remove a process from S.Queue */;
        /* place the process in ready queue */;
    }
}
```

### Advantages

1. Because the waiting processes will be permitted to enter their critical sections in FCFS order, the requirement of bounded waiting is met.
2. CPU cycles are saved, as a waiting process does not perform any busy waiting.

### Disadvantages

1. Complex to implement, since it involves implementation of FCFS.
2. Context switching is more, so more overheads are involved.

## Binary semaphore

It is a semaphore that takes on only the values 0 and 1.

1. A binary semaphore may be initialized to 0 or 1.
2. The **semwaitB** operation checks the semaphore value. If the value is 0, then the process executing the semwaitB is blocked. If the value is 1, then the value is changed to 0 and the process continues execution.
3. The **semsignalB** operation checks to see if any processes are blocked on this semaphore. If so, then a process blocked by a semwaitB operation is unblocked. If no processes are blocked, then the value of the semaphore is set to 1.

### Definition of semwaitB and semsignalB

```c
struct binary_semaphore
{
    enum {zero, one} value;
    QueueType Queue;
};
void semwaitB(binary_semaphore S)
{
    if (S.value == one)
        S.value = zero;
    else
    {
        /* place this process in S.Queue */;
        /* block this process */;
    }
}
void semsignalB(binary_semaphore S)
{
    if (S.Queue is empty)
        S.value = one;
    else
    {
        /* remove a process from S.Queue */;
        /* place process in ready list */;
    }
}
```

### Advantage

1. The implementation of a binary semaphore is extremely simple.

### Disadvantages

1. It does not meet the requirement of bounded waiting.
2. A process waiting to enter its critical section will perform busy waiting, thus wasting CPU cycles.

> **[Corrected]** These two disadvantages apply only to a **spinlock** implementation, where wait loops until the value is 1. The queue-based definition above blocks the process instead, so it does not busy wait, and with a FIFO queue it meets bounded waiting.

## Notes on semaphores

1. Binary semaphores have the same expressive power as general semaphores.
2. **Mutex:** It is similar to a binary semaphore. The key difference between the two is that the process that locks the mutex must be the one to unlock it.
3. Both counting semaphores and binary semaphores use a queue to hold processes waiting on the semaphore. In FIFO order, the process that has been blocked the longest is released from the queue first.
4. A semaphore whose definition includes the order of removal of blocked processes is referred to as a **strong semaphore**; otherwise it is a **weak semaphore**.
5. Strong semaphores guarantee freedom from starvation.

## Mutual exclusion using semaphores

```c
const int n = /* number of processes */;
semaphore S = 1;
void P(int i)
{
    while (true)
    {
        semwait(S);
        /* critical section */;
        semsignal(S);
        /* remainder */;
    }
}
void main()
{
    begin(P(1), P(2), ..., P(n));
}
```

### Example with processes P, Q and R

Processes P, Q and R access a shared resource protected by the semaphore S.

![Sequence of semwait and semsignal calls by P, Q and R, with the semaphore value going 1, 0, -1, -2, -1, 0 and Q then R waiting in the queue](./assets/mutual-exclusion-using-semaphore.svg)

| Operation | S after | Queue after | In critical section |
| --- | --- | --- | --- |
| Initially | 1 | empty | none |
| P semwait | 0 | empty | P |
| Q semwait | −1 | Q | P |
| R semwait | −2 | Q, R | P |
| P semsignal | −1 | R | Q |
| Q semsignal | 0 | empty | R |
| R semsignal | 1 | empty | none |

> **[Added]** The last row is not labelled in the figure.

### Spinlock version

If no process is executing in the critical section (CS), then the semaphore value is 1. The first process that executes the wait operation will decrement the value to 0 and enter its critical section. A process which executes the wait operation while a cooperating process is executing in its critical section will find the semaphore value to be 0 and keep looping in the while-loop of the wait operation. Because of this spinning, such binary semaphores are also known as **spin locks**. When the process executing in the CS exits, it will execute the signal operation and increment the semaphore value to 1.

> **[Added]** The wait operation in this version is:
>
> ```c
> wait(S)
> {
>     while (S <= 0)
>         ;   /* busy wait */
>     S--;
> }
> ```

How the spinlock version meets the critical section requirements:

- **Mutual exclusion: satisfied.** Only one of the cooperating processes can enter the critical section at a time, with the condition that the wait operation is executed atomically.
- **Progress: satisfied.** When no process is executing in the CS, the semaphore value will be 1. One of the waiting processes looping in wait will find the value 1, exit from the while-loop, decrement the value to 0 and enter the CS. Thus one of the waiting processes will enter its critical section immediately.
- **Bounded waiting: not met.** One of the waiting processes will get entry into its CS when the process executing in its critical section exits. As this selection is arbitrary, a process waiting to enter its CS may face starvation.

> **[Corrected]** The source says the wait operation is executed "automatically". The required property is that it is executed **atomically**.

## Observations and problems

1. Semaphores are easy to use.
2. `wait()` and `signal()` are to be implemented as atomic operations.
3. `signal()` and `wait()` may be exchanged by the programmer; this may result in deadlock or violation of mutual exclusion.

## Key facts

- Final value = initial value − number of waits + number of signals.
- A negative counting semaphore value gives the number of blocked processes.
- For mutual exclusion, initialize the semaphore to 1.
- A strong semaphore fixes the order of removal. A weak one does not.

## Commonly confused

- **Mutex and binary semaphore:** a mutex must be unlocked by the process that locked it. A binary semaphore can be signalled by another process.
- **Blocking semaphore and spinlock:** a blocking semaphore can go negative and does not waste CPU time. A spinlock's value never goes below 0, and its waiters keep using the CPU.

## Prerequisites

- [Critical Section and Mutual Exclusion](./critical-section.md)
