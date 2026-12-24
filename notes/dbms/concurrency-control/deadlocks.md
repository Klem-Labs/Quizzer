---
title: Deadlocks in Databases
subject: dbms
topic: concurrency-control
source: dbms notes.pdf
source_pages: [69, 70]
printed_pages: ["4.70", "4.71"]
status: in_review
---

# Deadlocks in Databases

A **deadlock** occurs when each transaction in a set of two or more transactions is waiting for some item that is locked by another transaction in the set. All of them wait indefinitely.

Deadlocks are possible only if one of the transactions wants an exclusive lock on a data item. No deadlock can exist among shared locks alone.

## Example

| T1 | T2 |
| --- | --- |
| Write lock (Z), granted | |
| | Read lock (Y), granted |
| | Read lock (Z), waits for T1 |
| Write lock (Y), waits for T2 | |

T1 is waiting for Y, which is locked by T2. T2 is waiting for Z, which is locked by T1.

> **[Corrected]** The source's table shows T2 requesting Z before Y. T2 would then wait for Z and never lock Y, so there would be no deadlock.

The graph below is called a **wait-for graph**. An edge Ti → Tj means that Ti is waiting for an item locked by Tj.

![T1 points to T2 with label Y, and T2 points to T1 with label Z](./assets/wait-for-graph.svg)

**[Added]** A deadlock exists if and only if the wait-for graph has a cycle.

## Controlling deadlocks

1. **Deadlock prevention:** a transaction requesting a new lock is aborted if there is a possibility that a deadlock can occur. Its changes are rolled back, its locks are released, and it is rescheduled.
2. **Deadlock detection:** the DBMS periodically tests the database for deadlocks. If one is found, one of the transactions (the **victim**) is rolled back and restarted, and the other continues.
3. **Deadlock avoidance:** a transaction must obtain all the locks it needs before it can be executed.

| Situation | Recommended method |
| --- | --- |
| Probability of deadlocks is low | Detection |
| Probability of deadlocks is high | Prevention |
| Response time is not a high priority | Avoidance |

> **[Added]** Many texts classify obtaining all locks in advance (conservative 2PL) as prevention.

## Prevention schemes based on timestamps

Prevention schemes decide whether a transaction involved in a possible deadlock should wait, be aborted, or pre-empt and abort another transaction.

Each transaction T has a timestamp TS(T), based on the order in which transactions start. If T1 starts before T2, then TS(T1) < TS(T2). The older transaction has the smaller timestamp.

Suppose that Tk tries to lock an item that is locked by TL with a conflicting lock:

| Scheme | Tk is older | Tk is younger |
| --- | --- | --- |
| **Wait-die** | Tk waits | Tk is aborted (dies) |
| **Wound-wait** | TL is aborted (wounded) | Tk waits |

An aborted transaction is restarted later with the **same** timestamp. **[Added]** It therefore eventually becomes the oldest, so it does not starve.

Both schemes end up aborting the younger of the two transactions. **[Added]** Waiting is allowed in only one direction of age, so no cycle can form. Some transactions may be aborted even though no deadlock would have occurred.

## Key facts

- Wait-die: older waits, younger dies. Wound-wait: older wounds, younger waits.
- In both schemes the younger transaction is the one aborted.
- A cycle in the wait-for graph means deadlock.

## Commonly confused

- **[Added] Pre-emption:** wait-die is non-pre-emptive, because a transaction only aborts itself. Wound-wait is pre-emptive, because the requester aborts the lock holder.

## Prerequisites

- [Locks](./locks.md)
- [Deadlock Basics and Necessary Conditions](../../os/deadlocks/deadlock-basics.md)
