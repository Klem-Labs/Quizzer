---
title: Schedules and Conflicts
subject: dbms
topic: serializability
source: dbms notes.pdf
source_pages: [70, 71]
printed_pages: ["4.71", "4.72"]
status: in_review
---

# Schedules and Conflicts

## Schedule

Given a set of transactions, any execution of those transactions, interleaved or otherwise, is called a **schedule**. Formally, a schedule S of n transactions T1, T2, …, Tn is an ordering of their operations in which the operations of each Ti appear in the same order as in Ti.

- A **serial schedule** executes the transactions one at a time, with no interleaving.
- A schedule that is not serial is an **interleaved** or **non-serial** schedule.

**[Added]** n transactions have n! possible serial schedules.

## Notation

For recovery and concurrency control, we are mainly interested in the read, write, commit and abort operations. They are written R, W, C and A, with the transaction number as a subscript.

**Example:**

| T1 | T2 |
| --- | --- |
| read_item(X) | |
| X = X − N | |
| | read_item(X) |
| | X = X + M |
| write_item(X) | |
| read_item(Y) | |
| | write_item(X) |
| | write_item(Y) |
| Y = Y + N | |
| write_item(Y) | |
| | commit |

S: R1(X); R2(X); W1(X); R1(Y); W2(X); W2(Y); W1(Y); C2

## Conflicting operations

Two operations in a schedule **conflict** if they satisfy all three conditions:

1. They belong to different transactions.
2. They access the same data item.
3. At least one of them is a write.

In the schedule S above:

| Operations | Conflict? | Reason |
| --- | --- | --- |
| R1(X), W2(X) | Yes | |
| R2(X), W1(X) | Yes | |
| W1(X), W2(X) | Yes | |
| **[Added]** R1(Y), W2(Y) | Yes | |
| **[Added]** W2(Y), W1(Y) | Yes | |
| R1(X), R2(X) | No | Both are reads |
| W1(X), W2(Y) | No | Different data items |
| R1(X), W1(X) | No | Same transaction |

**[Added]** Conflicts are named by the order of the operations: read then write is **RW**, write then read is **WR**, and write then write is **WW**.

## Complete schedule

A schedule S of n transactions is a **complete schedule** if:

1. The operations in S are exactly those in T1, T2, …, Tn, including a commit or abort as the last operation of each transaction.
2. Any pair of operations from the same transaction appears in the same order as in that transaction.
3. For any two conflicting operations, one of the two occurs before the other in the schedule.

Condition 3 allows two non-conflicting operations to occur without defining which occurs first, so a schedule is a **partial order** of the operations.

Complete schedules are rare in a running system, because new transactions are continually being submitted. Hence the **committed projection** C(S) is useful. It includes only the operations in S that belong to committed transactions.

## Key facts

- A conflict needs different transactions, the same item and at least one write.
- Two reads never conflict.

## Commonly confused

- **Serial and serializable:** a serial schedule has no interleaving. A [serializable](./serializability.md) schedule may be interleaved but is equivalent to a serial one.

## Prerequisites

- [Transaction Operations and States](../transactions/transaction-operations-and-states.md)
