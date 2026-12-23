---
title: Deadlock Basics and Necessary Conditions
subject: os
topic: deadlocks
source: operating systems.pdf
source_pages: [34, 35]
printed_pages: ["7.35", "7.36"]
status: in_review
---

# Deadlock Basics and Necessary Conditions

A **deadlock** is a situation where a process or set of processes is blocked, waiting for some resource that is held by other waiting processes.

## System model

Let the resource types be $R_1, R_2, \ldots, R_m$ (like CPU cycles, memory space, input/output (I/O) devices, etc.). Each resource type $R_i$ has $W_i$ instances. Each process utilizes a resource as follows:

1. **Request:** A process needing a resource will request the operating system (OS) for assignment of the needed resource. Then the process waits till the OS assigns it an instance of the requested resource.
2. **Assignment:** The OS will assign to the requesting process an instance of the requested resource whenever it is available. Then the process comes out of its waiting state.
3. **Use:** The process will use the assigned resource. If the resource is non-sharable, the process will have exclusive access to it.
4. **Release:** After the process has finished with the assigned resource, it will return the resource to the system pool. The released resource can now be assigned to another waiting process.

### Example: bridge crossing

![Two cars facing each other on a narrow bridge, with other cars waiting behind them](./assets/bridge-crossing.svg)

- Traffic is allowed only in one direction. Each section of a bridge can be viewed as a resource.
- If a deadlock occurs, it can be resolved if one car backs up (pre-empt resources and rollback). Several cars may have to be backed up if a deadlock occurs.
- The problem of starvation (infinite wait) is possible.

## Types of resources

### Reusable resources

These resources can be safely used by only one process at a time, and are not depleted by that use.

Examples: processors, I/O channels, main and secondary memory, devices and files, etc.

**Example:** Consider two processes P and Q that compete for exclusive access to a disk file D and tape drive T.

| Step | Process P | Step | Process Q |
| --- | --- | --- | --- |
| P0 | Request (D) | Q0 | Request (T) |
| P1 | Lock (D) | Q1 | Lock (T) |
| P2 | Request (T) | Q2 | Request (D) |
| P3 | Lock (T) | Q3 | Lock (D) |
| P4 | Perform function | Q4 | Perform function |
| P5 | Unlock (D) | Q5 | Unlock (T) |
| P6 | Unlock (T) | Q6 | Unlock (D) |

P and Q are executing on a single processor in interleaved fashion. Deadlock occurs if each process holds one resource and requests the other. For example, deadlock occurs with this interleaving:

P0, P1, Q0, Q1, P2, Q2

One strategy to deal with this type of deadlock is to impose system design constraints concerning the order in which resources can be requested.

### Consumable resources

A consumable resource is one that can be created and destroyed. There is no limit on the number of consumable resources of a particular type.

Examples: interrupts, signals, messages, etc.

**Example:** In the following pair of processes, each process attempts to receive a message from the other process and then send a message to the other process:

| P1 | P2 |
| --- | --- |
| ... | ... |
| receive (P2); | receive (P1); |
| ... | ... |
| send (P2, M1); | send (P1, M2); |

Deadlock occurs in this case if the receive is blocking.

There is no single effective strategy that can deal with all types of deadlocks.

## Deadlock characteristics

Deadlock is an undesirable state of the system. The following four conditions must hold **simultaneously** for a deadlock to occur:

1. **Mutual exclusion:** A resource can be used by only one process at a time. If another process requests that resource, then the requesting process must be delayed until the resource has been released.
2. **Hold and wait:** Some processes must be holding some resources in a non-sharable mode and at the same time must be waiting to acquire some more resources, which are currently held by other processes in a non-sharable mode.
3. **No pre-emption:** Resources granted to a process can be released back to the system only as a result of the voluntary action of that process, after the process has completed its task.
4. **Circular wait:** Deadlocked processes are involved in a circular chain such that each process holds one or more resources being requested by the next process in the chain.

![Circular wait: P1 requests R1 held by P2, P2 requests R2 held by P3, P3 requests R3 held by P4, and P4 requests R4 held by P1](./assets/circular-wait.svg)

## Key facts

- All four conditions must hold at the same time. Breaking any one prevents deadlock.
- Reusable resources are not depleted by use. Consumable resources are created and destroyed.
- Deadlock is possible with both kinds of resources.

## Commonly confused

- **Deadlock and starvation:** deadlocked processes wait for each other and cannot proceed without outside action. A starving process could proceed if it were given the resource.
- **[Added] Hold and wait, and circular wait:** circular wait implies hold and wait, but hold and wait can exist without a cycle.

## Prerequisites

- [Concurrency and Race Conditions](../synchronization/concurrency-and-race-conditions.md)
