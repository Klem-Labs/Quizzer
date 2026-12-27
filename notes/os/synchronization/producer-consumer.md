---
title: Producer–Consumer (Bounded Buffer) Problem
subject: os
topic: synchronization
source: operating systems.pdf
source_pages: [22, 23]
printed_pages: ["7.23", "7.24"]
status: in_review
---

# Producer–Consumer (Bounded Buffer) Problem

This is one of three classical problems of synchronization. The others are the readers/writers problem and the dining philosophers problem.

## The problem

1. The producer inserts items in the buffer and updates the insertion pointer (`in`).
2. The consumer consumes items in the buffer and updates the removal pointer (`out`).
3. Both update information about how full or how empty the buffer is.
4. The solution must prevent buffer overflow, prevent buffer underflow and give proper synchronization.

## Infinite buffer

### Without synchronization

| Producer | Consumer |
| --- | --- |
| repeat | repeat |
| produce item v; | while (in <= out); |
| b[in] = v; | w = b[out]; |
| in = in + 1; | out = out + 1; |
| forever; | consume w; |
| | forever; |

### With a binary semaphore

`S` is a binary semaphore for mutual exclusion on the buffer, initially 1.

| Producer | Consumer |
| --- | --- |
| repeat | repeat |
| produce item v; | while (in <= out); |
| semwaitB(S); | semwaitB(S); |
| b[in] = v; | w = b[out]; |
| in = in + 1; | out = out + 1; |
| semsignalB(S); | semsignalB(S); |
| forever; | consume w; |
| | forever; |

If the producer is slow or late, then the consumer will be busy waiting at the while statement.

> **[Corrected]** The source's consumer calls `SemsignalB(S)` before `w = b[out]`. It must be `semwaitB(S)`, or there is no mutual exclusion.

### Improved solution with a counting semaphore

`n` is a counting semaphore for the number of items in the buffer. Initially n = 0 and S = 1.

| Producer | Consumer |
| --- | --- |
| repeat | repeat |
| produce item v; | semwait(n); |
| semwait(S); | semwait(S); |
| b[in] = v; | w = b[out]; |
| in = in + 1; | out = out + 1; |
| semsignal(S); | semsignal(S); |
| semsignal(n); | consume w; |
| forever; | forever; |

> **[Added]** The consumer now blocks on `semwait(n)` when the buffer is empty, so it no longer busy waits.

## Bounded (circular) buffer

### Without semaphores

Here `n` is the size of the buffer.

| Producer | Consumer |
| --- | --- |
| repeat | repeat |
| produce item v; | while (in == out) |
| while ((in + 1) % n == out) | &nbsp;&nbsp;no operation; |
| &nbsp;&nbsp;no operation; | w = b[out]; |
| b[in] = v; | out = (out + 1) % n; |
| in = (in + 1) % n; | consume w; |
| forever; | forever; |

- The buffer is empty when `in == out`.
- The buffer is full when `(in + 1) % n == out`.

> **[Added]** This scheme can hold at most n − 1 items, because a full buffer would otherwise look the same as an empty one.

### With semaphores

The buffer size is enforced using another counting semaphore, `e`, for the number of empty slots.

| Semaphore | Counts | Initial value |
| --- | --- | --- |
| S | Mutual exclusion on the buffer | 1 |
| n | Items in the buffer | 0 |
| e | Empty slots | Size of the bounded buffer |

| Producer | Consumer |
| --- | --- |
| repeat | repeat |
| produce item v; | semwait(n); |
| semwait(e); | semwait(S); |
| semwait(S); | w = b[out]; |
| b[in] = v; | out = (out + 1) % size; |
| in = (in + 1) % size; | semsignal(S); |
| semsignal(S); | semsignal(e); |
| semsignal(n); | consume w; |
| forever; | forever; |

> **[Corrected]** In the source, both processes wait on `e` and signal `e`, and `n` does not appear as a semaphore. That version never stops the consumer from reading an empty buffer. The producer must signal `n`, and the consumer must wait on `n`. The buffer size is written as `size` here because `n` is the semaphore.

### C implementation and deadlock trap

> **[Added]** Using the common textbook names `empty` (initialized to `BUFFER_SIZE`), `full` (initialized to `0`), and `mutex` (initialized to `1`):

```c
#include <semaphore.h>

#define BUFFER_SIZE 8

int buffer[BUFFER_SIZE];
int in = 0, out = 0;
sem_t empty;   /* initialized to BUFFER_SIZE */
sem_t full;    /* initialized to 0 */
sem_t mutex;   /* initialized to 1 */

void produce(int item) {
    sem_wait(&empty);          /* 1. wait for a free slot first */
    sem_wait(&mutex);          /* 2. lock the buffer */
    buffer[in] = item;
    in = (in + 1) % BUFFER_SIZE;
    sem_post(&mutex);
    sem_post(&full);
}

int consume(void) {
    sem_wait(&full);           /* 1. wait for an item first */
    sem_wait(&mutex);          /* 2. lock the buffer */
    int item = buffer[out];
    out = (out + 1) % BUFFER_SIZE;
    sem_post(&mutex);
    sem_post(&empty);
    return item;
}
```

**Why reversing `wait(mutex)` and `wait(empty)` deadlocks:** Suppose the buffer is **full** (`empty = 0`). If the producer calls `sem_wait(&mutex)` **before** `sem_wait(&empty)`, it acquires `mutex` (`0`) and then blocks on `empty`. When the consumer runs to free a slot, it blocks on `sem_wait(&mutex)` — neither process can ever wake the other. The symmetric deadlock occurs if the consumer reverses `wait(full)` and `wait(mutex)` on an empty buffer.

## Key facts

- The producer waits on `e` (empty slots) and signals `n` (items). The consumer does the reverse.
- `S` starts at 1, `n` at 0 and `e` at the buffer size.
- **[Added]** The order of the waits matters. Taking `S` before `e` or `n` can cause deadlock. The order of the signals does not.

## Commonly confused

- **Counting semaphores and S:** `n` and `e` coordinate the two processes. `S` only protects the buffer.

## Prerequisites

- [Semaphores](./semaphores.md)
