---
title: Process Interaction and Cooperation
subject: os
topic: synchronization
source: operating systems.pdf
source_pages: [17, 18]
printed_pages: ["7.18", "7.19"]
status: in_review
---

# Process Interaction and Cooperation

## Process classification

1. **Independent (isolated) process:** It cannot affect or be affected by the execution of another process.
2. **Cooperating process:** It can affect or be affected by the execution of another process.

We can classify the ways in which processes interact on the basis of the degree to which they are aware of each other's existence:

| Awareness | Relationship | Potential problems |
| --- | --- | --- |
| Unaware of each other | Competition | Mutual exclusion, deadlock, starvation |
| Indirectly aware of each other | Cooperation by sharing | Mutual exclusion, deadlock, starvation, data coherence |
| Directly aware of each other | Cooperation by communication | Deadlock, starvation |

## Competition among processes for resources

1. This situation arises when processes are unaware of each other.
2. There is no exchange of information between the competing processes.
3. But the execution of one process may affect the behaviour of competing processes.
4. With competing processes, there will be three control problems:

- **Need for mutual exclusion.** Example: Suppose two or more processes require access to a single non-sharable resource, such as a printer. That resource is referred to as a **critical resource** and the portion of the program that uses it is called the **critical section** of the program. In the case of a printer, only one process will have control of the printer while it prints an entire file.
- **Possibility of deadlock.** Example: Two processes waiting for each other indefinitely for the release of resources.
- **Possibility of starvation.** Example: One process is denied access to a particular resource which is required for the execution of that process.

Control of competition inevitably involves the OS, because it is the OS that allocates resources.

## Cooperation among processes by sharing

This situation arises when the processes are indirectly aware of each other. Processes may use and update the shared data without reference to other processes, but know that other processes may have access to the same data. So the control mechanism must ensure the integrity of the shared data. Problems with this type of sharing are:

1. Mutual exclusion
2. Deadlock
3. Starvation
4. Data coherence

### Data coherence

Suppose two items of data p and q are maintained in the relationship p = q, that is, any program that updates p and q must maintain the relationship.

- P1: `p = p + 1; q = q + 1;`
- P2: `p = p * 2; q = q * 2;`

Let the state initially be consistent, with p = 2, q = 2. Mutual exclusion is applied to p and q separately, and the concurrent execution is:

| Step | Process | Statement | p | q |
| --- | --- | --- | --- | --- |
| 1 | P1 | `p = p + 1` | 3 | 2 |
| 2 | P2 | `q = q * 2` | 3 | 4 |
| 3 | P1 | `q = q + 1` | 3 | 5 |
| 4 | P2 | `p = p * 2` | 6 | 5 |

The final values are p = 6, q = 5. So consistency is not maintained.

> **[Added]** The fix is to make each process's whole pair of updates one critical section.
>
> **[Corrected]** In this source example, P2 runs its statements in the reverse of its program order. A similar inconsistency occurs in program order: P1's `p` update, both of P2's updates, then P1's `q` update gives p = 6, q = 5.

## Cooperation among processes by communication

This situation arises when processes are aware of each other directly. All the processes communicate with each other to synchronize or coordinate the various activities. Problems with this communication are:

1. Deadlock
2. Starvation

> **[Added]** Mutual exclusion is not listed here because nothing is shared when processes pass messages.

## Key facts

- Data coherence is a problem only with cooperation by sharing.
- Competing processes exchange no information but can still affect each other.
- Mutual exclusion on each variable separately does not guarantee data coherence.

## Commonly confused

- **Critical resource and critical section:** the resource is the non-sharable thing, such as a printer. The section is the code that uses it.

## Prerequisites

- [Concurrency and Race Conditions](./concurrency-and-race-conditions.md)
