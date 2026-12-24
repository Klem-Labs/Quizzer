# Synchronization Quiz: Medium

Interview preparation quiz based on the [synchronization notes](../../../notes/os/synchronization/).

- **Part A:** 12 multiple-choice questions, one correct option each, 1 mark each.
- **Part B:** 3 interview questions to answer aloud, 4 marks each.
- **Suggested time:** 35 minutes. Keep paper ready to trace shared variables and semaphore values.

Unless a question says otherwise, assume semaphores are blocking and FIFO (strong), and all wait/signal and hardware instructions execute atomically.

## Part A: Multiple choice

### Question 1

Two processes P1 and P2 share global variables `a = 2` and `b = 3` on a **single-processor** multiprogramming system. P1 executes the atomic statement `a = a + b`, and P2 executes the atomic statement `b = a + b`. Which statement is correct?

- A. A race condition cannot occur on a uniprocessor, so the final values are always `a = 5, b = 8`
- B. A race condition can occur due to interleaving; `(5, 8)` and `(7, 5)` are both possible final values
- C. A race condition can occur only if `a` and `b` are stored on disk rather than in memory
- D. `(5, 8)` is possible, but `(7, 5)` can occur only on a multiprocessor system

<details>
<summary>Answer</summary>

**B.** Even on a uniprocessor, the scheduler can interleave processes in different orders, making the final values depend on execution timing.

- If P1 runs before P2: `a = 2 + 3 = 5`, then `b = 5 + 3 = 8` → `(5, 8)`.
- If P2 runs before P1: `b = 2 + 3 = 5`, then `a = 2 + 5 = 7` → `(7, 5)`.

A and D reflect the common misconception that race conditions need parallel execution on multiple CPUs. Overlap happens only on multiprocessors, but interleaving alone is enough to cause a race condition.

Notes: [Concurrency and Race Conditions](../../../notes/os/synchronization/concurrency-and-race-conditions.md)

</details>

### Question 2

Two processes cooperate by sharing variables `p` and `q`, which must always satisfy `p = q`. Initially `p = 3` and `q = 3`.

- P1: `p = p + 1; q = q + 1;`
- P2: `p = p * 2; q = q * 2;`

Suppose mutual exclusion is applied to `p` and `q` *separately* (one lock for `p`, a different lock for `q`). Which statement is true?

- A. Because each variable is locked individually, `p = q` is guaranteed at the end
- B. Separate locks prevent data coherence problems, though they may cause starvation
- C. The final state can violate `p = q` (for example, `p = 8, q = 7`) because each process's pair of updates is not a single critical section
- D. Data coherence is a concern only in cooperation by communication, not sharing

<details>
<summary>Answer</summary>

**C.** Locking `p` and `q` separately keeps each individual statement atomic, but it allows the two processes to interleave between their first and second statements.

For example, in program order:
1. P1 runs `p = p + 1` → `p = 4, q = 3`
2. P2 runs `p = p * 2` → `p = 8, q = 3`
3. P2 runs `q = q * 2` → `p = 8, q = 6`
4. P1 runs `q = q + 1` → `p = 8, q = 7`

The fix is to place each process's entire pair of updates inside a single critical section. D is backwards: data coherence applies only to cooperation by sharing.

Notes: [Process Interaction and Cooperation](../../../notes/os/synchronization/process-interaction.md)

</details>

### Question 3

A proposed critical section solution guarantees that:

1. No two processes are ever in their critical sections at the same time.
2. Whenever the critical section is free and one or more processes want to enter, only processes outside their remainder sections participate in the decision, and one is chosen without indefinite delay.
3. However, one unlucky process can be repeatedly passed over whenever other processes keep requesting entry.

Which requirements are satisfied?

- A. Mutual exclusion and bounded waiting, but not progress
- B. Progress and bounded waiting, but not mutual exclusion
- C. Mutual exclusion only
- D. Mutual exclusion and progress, but not bounded waiting

<details>
<summary>Answer</summary>

**D.** Statement 1 gives mutual exclusion, and statement 2 gives progress. Statement 3 directly violates bounded waiting, because there is no upper bound on how many times other processes can enter before a waiting process gets its turn.

A and B confuse progress with bounded waiting: progress guarantees that *some* waiting process enters when the section is free, whereas bounded waiting guarantees that *each particular* process enters eventually.

Notes: [Critical Section and Mutual Exclusion](../../../notes/os/synchronization/critical-section.md)

</details>

### Question 4

A developer writes mutual exclusion using the atomic `exchange` instruction, but accidentally initializes the local variable `ki = 1` **before** the outer `while (true)` loop instead of inside it:

```c
int ki = 1;
while (true)
{
    do
        exchange(&ki, &S);
    while (ki != 0);
    /* critical section */
    S = 0;
    /* remainder */
}
```

What happens when a process tries to enter its critical section a **second** time?

- A. Mutual exclusion can break, because `ki` is still `0` and `exchange` can reset `S` to `0` while another process is inside
- B. Deadlock occurs immediately, because `ki` is never reset to `1`
- C. The process enters a busy-waiting loop forever on the second iteration
- D. Nothing goes wrong, because `S = 0` already resets the lock at exit

<details>
<summary>Answer</summary>

**A.** When the process exits the `do...while` loop on its first entry, `ki` is `0`. On the second iteration, `exchange(&ki, &S)` swaps that `0` into `S`. If another process is currently inside its critical section (`S == 1`), `S` becomes `0` (letting a third process in) and `ki` becomes `1`.

B and C are wrong because `ki` becoming `0` makes entry *too permissive*, not blocked. Setting `ki = 1` before every attempt fixes the bug.

Notes: [Hardware Support for Mutual Exclusion](../../../notes/os/synchronization/hardware-mutual-exclusion.md)

</details>

### Question 5

A counting semaphore `S` is initialized to `4`. Over some period, processes execute `9` `semwait(S)` operations and `3` `semsignal(S)` operations (and no other operations on `S`). What is the final value of `S`, and how many processes are currently blocked on `S`?

- A. `2`, with `0` processes blocked
- B. `−2`, with `2` processes blocked
- C. `−2`, with `0` processes blocked
- D. `0`, with `2` processes blocked

<details>
<summary>Answer</summary>

**B.** For a counting semaphore:

$$\text{final value} = \text{initial value} - \text{waits} + \text{signals} = 4 - 9 + 3 = -2$$

When a counting semaphore is negative, its magnitude gives the number of processes waiting in its queue, so `2` processes are blocked.

A reverses the sign. C and D describe a spinlock misunderstanding: a *blocking* counting semaphore can go negative, whereas a spinlock's value stays non-negative and waiters keep spinning.

Notes: [Semaphores](../../../notes/os/synchronization/semaphores.md)

</details>

### Question 6

Which statement correctly distinguishes **mutex vs binary semaphore** and **strong vs weak semaphore**?

- A. A binary semaphore can only be unlocked by the process that locked it, and a strong semaphore uses busy waiting
- B. A mutex can take any non-negative integer value, and a weak semaphore guarantees FIFO order
- C. A mutex and a binary semaphore are identical in every respect, and a strong semaphore can go negative while a weak one cannot
- D. A mutex must be unlocked by the process that locked it (unlike a binary semaphore), and a strong semaphore specifies the order of removal from its queue (unlike a weak one)

<details>
<summary>Answer</summary>

**D.** A binary semaphore may be signalled by a different process from the one that waited on it, whereas a mutex enforces ownership: only the locking process may unlock it. A strong semaphore defines the removal order (such as FIFO, which guarantees freedom from starvation); a weak semaphore does not.

A reverses ownership and misstates what makes a semaphore strong. B confuses a mutex with a counting semaphore and swaps strong/weak.

Notes: [Semaphores](../../../notes/os/synchronization/semaphores.md)

</details>

### Question 7

In the bounded-buffer producer–consumer solution with semaphores `S = 1` (mutual exclusion), `n = 0` (items), and `e = size` (empty slots), a programmer swaps the two waits in the producer:

```c
semwait(S);
semwait(e);
/* insert item into buffer */
semsignal(S);
semsignal(n);
```

What is the most serious consequence?

- A. Deadlock when the buffer is full
- B. Buffer overflow when the producer is faster than the consumer
- C. Loss of mutual exclusion when both producer and consumer access the buffer
- D. No problem, because both semaphores are still acquired before inserting

<details>
<summary>Answer</summary>

**A.** If the buffer is full (`e == 0`), the producer acquires `S` (setting it to `0`) and then blocks on `semwait(e)`. When the consumer tries to remove an item and free a slot, it blocks on `semwait(S)` before it can ever call `semsignal(e)`. Neither process can proceed.

B and C are wrong because `e` still tracks capacity and `S` still protects the buffer; the problem is lock-ordering deadlock. By contrast, swapping the order of the two `semsignal` calls does not cause deadlock.

Notes: [Producer–Consumer (Bounded Buffer) Problem](../../../notes/os/synchronization/producer-consumer.md)

</details>

### Question 8

A circular bounded buffer of array size `n = 8` is implemented **without** semaphores. It treats the buffer as empty when `in == out` and full when `(in + 1) % n == out`. At most how many items can this buffer hold at one time, and why?

- A. `8`, because modulo arithmetic wraps `in` around to `0`
- B. `8`, because `in` and `out` are updated by different processes
- C. `7`, because leaving one slot empty distinguishes a full buffer from an empty one
- D. `6`, because one slot is reserved for each of `in` and `out`

<details>
<summary>Answer</summary>

**C.** If all `8` slots were allowed to fill, `in` would wrap all the way around to equal `out`, making the full state indistinguishable from the empty state (`in == out`). Stopping when `(in + 1) % 8 == out` reserves one unused slot, so capacity is `n − 1 = 7`.

A and B overlook that ambiguity between full and empty. D reserves an extra slot unnecessarily.

Notes: [Producer–Consumer (Bounded Buffer) Problem](../../../notes/os/synchronization/producer-consumer.md)

</details>

### Question 9

In the **readers-priority** solution to the readers/writers problem, semaphore `S` protects the shared data, semaphore `x` protects the reader count `Num`, and only the first reader (`Num == 1`) waits on `S` while only the last reader (`Num == 0`) signals `S`.

Suppose `3` readers are currently inside `readunit()`. A writer arrives and calls `semwait(S)`, and then a `4th` reader arrives. What happens?

- A. The `4th` reader blocks on `S` behind the writer
- B. The writer stays blocked on `S`, and the `4th` reader enters `readunit()` immediately
- C. Both the writer and the `4th` reader block on `x` until the first `3` readers finish
- D. The writer pre-empts the `3` active readers to prevent starvation

<details>
<summary>Answer</summary>

**B.** When the `4th` reader arrives, it acquires `x`, increments `Num` from `3` to `4`, sees `Num != 1`, and skips `semwait(S)` entirely. It releases `x` and enters `readunit()` right away while the writer remains blocked on `S`.

This exact behaviour is why Solution 1 can starve writers if readers keep arriving continuously. To favour writers instead, Solution 2 stops admitting new readers as soon as a writer is waiting.

Notes: [Readers/Writers Problem](../../../notes/os/synchronization/readers-writers.md)

</details>

### Question 10

In the deadlock-free dining philosophers solution with `5` philosophers and `5` forks, a semaphore `room` is initialized to `4`, and each philosopher executes `wait(room)` before picking up the left and right forks. Which statement is most accurate?

- A. It prevents deadlock because `room` ensures only one philosopher eats at a time
- B. It prevents deadlock because philosophers now pick up both forks in a single atomic step
- C. It prevents deadlock, and guarantees no starvation even with weak semaphores
- D. It prevents deadlock because at most `4` philosophers compete for `5` forks, breaking circular wait; preventing starvation also requires strong (FIFO) semaphores

<details>
<summary>Answer</summary>

**D.** By the pigeonhole principle, if at most `4` philosophers sit at the table competing for `5` forks, at least one philosopher is guaranteed to get both forks and finish eating, so all `5` cannot hold one fork each in a circular wait. Strong (FIFO) semaphores are also needed to ensure no individual philosopher starves.

A is wrong because up to `2` non-adjacent philosophers can still eat concurrently. B describes a different strategy; here each fork is still acquired with a separate `wait`.

Notes: [Dining Philosophers Problem](../../../notes/os/synchronization/dining-philosophers.md)

</details>

### Question 11

Inside a monitor, process P executes `csignal(c)` when **no** process is currently waiting on condition variable `c`. Later, process Q enters the monitor and executes `cwait(c)`. What happens?

- A. Q suspends on `c` and releases the monitor, because the earlier `csignal(c)` was lost
- B. Q continues immediately without suspending, because `c` remembers the earlier signal
- C. `csignal(c)` throws an error because condition queues cannot be empty
- D. Q blocks outside the monitor entry queue until P calls `csignal(c)` a second time

<details>
<summary>Answer</summary>

**A.** Unlike `semsignal`, which increments a semaphore's count so the signal is remembered, `csignal(c)` does nothing when no process is waiting on `c`. When Q later calls `cwait(c)`, it always suspends on condition `c`'s queue and frees the monitor for another process.

B describes a semaphore, not a monitor condition variable. D misstates where Q waits: each condition variable has its own queue separate from the monitor's entry queue.

Notes: [Monitors](../../../notes/os/synchronization/monitors.md)

</details>

### Question 12

Processes achieve mutual exclusion via **message passing** using a shared mailbox `box`, initialized with a single null message, using `receive(box, msg)` before the critical section and `send(box, msg)` after it. Which combination of addressing and synchronization does this rely on?

- A. Direct explicit addressing with blocking send and non-blocking receive
- B. Indirect addressing with non-blocking send and non-blocking receive
- C. Indirect addressing with non-blocking send and blocking receive
- D. Direct implicit addressing with blocking send and blocking receive (rendezvous)

<details>
<summary>Answer</summary>

**C.** A mailbox is **indirect addressing**, decoupling senders from receivers. A process must **block on `receive`** if the mailbox is empty (otherwise two processes could enter the critical section), and `send` is **non-blocking** so a process leaving its critical section can put the token message back into the mailbox without waiting for the next receiver.

A and D use direct addressing rather than a shared mailbox. B fails mutual exclusion because a non-blocking receive would return without the token.

Notes: [Message Passing](../../../notes/os/synchronization/message-passing.md)

</details>

## Part B: Interview questions

Answer each one aloud in about two minutes before you open the answer. Give yourself one mark per point covered.

### Question 13

Compare **interrupt disabling** and **special machine instructions** (such as `compare_and_swap` or `exchange`) as hardware mechanisms for mutual exclusion. Where does each one break down?

<details>
<summary>Marking points</summary>

1. **Interrupt disabling:** works only on a uniprocessor by preventing interleaving inside the critical section. It degrades efficiency because the CPU cannot interleave other work, and it fails completely on multiprocessors because other CPUs can still access shared memory concurrently.
2. **Special machine instructions:** `compare_and_swap` and `exchange` execute atomically in hardware and work on any number of processes across both uniprocessors and multiprocessors sharing main memory, and can support multiple critical sections.
3. **Busy waiting cost:** spinlocks built on these instructions waste CPU cycles because waiting processes keep looping on the lock variable rather than blocking and releasing the CPU.
4. **Correctness risks:** starvation is possible (selection is arbitrary), and deadlock is possible under priority scheduling on a uniprocessor if a high-priority process spins waiting for a lock held by a pre-empted low-priority process.

**Likely follow-up:** "Why is `compare_and_swap` still used in real operating systems if it busy-waits?" For very short critical sections on multiprocessors, spinning can be cheaper than the context-switch overhead of blocking and waking a process. This follow-up goes beyond the notes.

</details>

### Question 14

Walk through how the **readers-priority** solution to the readers/writers problem uses its two semaphores `S` and `x`, then explain the starvation trade-off between readers-priority and writers-priority.

<details>
<summary>Marking points</summary>

1. **Role of each semaphore:** `S` enforces mutual exclusion on the shared data (between writers, and between any writer and the group of readers). `x` protects only the shared counter `Num` so concurrent readers update it atomically.
2. **Why only first and last readers touch `S`:** the first reader (`Num == 1`) calls `semwait(S)` to lock out writers while still releasing `x` so other readers can enter. Each subsequent reader skips `S` and reads concurrently. The last reader (`Num == 0`) calls `semsignal(S)` to let a waiting writer in.
3. **Readers-priority starvation:** if new readers keep arriving while at least one reader is already active, `Num` never drops to `0`, so writers can starve indefinitely.
4. **Writers-priority trade-off:** once a writer is waiting, no new readers are admitted until the writer finishes. This protects writers from starving, but a steady stream of writers can now starve readers.

**Likely follow-up:** "What happens if a reader forgets to wrap `Num = Num + 1` in `semwait(x)` / `semsignal(x)`?" Two readers could both read `Num == 0`, both increment it to `1`, and both call `semwait(S)` — causing the second reader to block on `S` even though another reader is already inside, or causing a lost update so `Num` never reaches `0` and writers deadlock forever.

</details>

### Question 15

You need to coordinate concurrent processes in a system. How do **semaphores**, **monitors**, and **message passing** compare, and how would you decide which one to use?

<details>
<summary>Marking points</summary>

1. **Semaphores:** low-level integer primitives (`semwait` / `semsignal`) that avoid busy waiting when implemented with queues. Because the programmer must place every wait and signal manually, swapping or omitting them easily causes deadlock or breaks mutual exclusion.
2. **Monitors:** a language-level construct that encapsulates shared data and procedures so mutual exclusion is enforced automatically (only one process active inside the monitor at a time). Condition variables (`cwait` / `csignal`) handle synchronization, though `csignal` is lost if nobody is waiting.
3. **Message passing:** provides both communication and synchronization via `send` and `receive`, without requiring shared memory. Mailboxes (indirect addressing) decouple senders and receivers and can even implement mutual exclusion with a single token message.
4. **How to choose:** prefer monitors when a language supports them and processes share memory, for safer mutual exclusion. Use semaphores for lower-level or cross-process OS synchronization where fine-grained signalling counts matter. Use message passing when processes do not share memory or are directly coordinating via communication.

**Likely follow-up:** "Does a monitor eliminate deadlock?" No. While it guarantees mutual exclusion automatically, a process can still deadlock inside a monitor — for example, by calling `cwait` on a condition that is never signalled, or by calling into a second monitor while holding the first.

</details>

## Scoring

Part A is worth 12 marks and Part B is worth 12 marks.

| Score | Suggested next step |
| --- | --- |
| 20–24 | Move on to harder problems |
| 14–19 | Reread the notes linked from the questions you missed |
| Below 14 | Reread the topic, then redo the worked examples by hand |
