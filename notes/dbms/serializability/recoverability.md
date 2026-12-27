---
title: Recoverability
subject: dbms
topic: serializability
source: dbms notes.pdf
source_pages: [71, 72]
printed_pages: ["4.72", "4.73"]
status: in_review
---

# Recoverability

Recoverability ensures that once a transaction T is committed, it should never be necessary to roll back T.

## Reading from a transaction

A transaction T **reads from** transaction T′ in a schedule S if some item X is first written by T′ and later read by T. In addition:

- T′ should not have been aborted before T reads X.
- No other transaction should write X after T′ writes it and before T reads it, unless that transaction has aborted before T reads X.

## Recoverable schedule

A schedule S is **recoverable** if no transaction T in S commits until all transactions T′ that have written an item that T reads have committed. Schedules that do not meet this are **non-recoverable** and should not be permitted.

**Example:** Check whether this schedule is recoverable.

S: R1(X); R2(X); W1(X); R1(Y); W2(X); C2; W1(Y); C1

| T1 | T2 |
| --- | --- |
| R1(X) | |
| | R2(X) |
| W1(X) | |
| R1(Y) | |
| | W2(X) |
| | C2 |
| W1(Y) | |
| C1 | |

T2 commits before T1. But R2(X) comes before W1(X), so T2 never reads a value written by T1. The schedule is **recoverable**.

> **[Corrected]** The source names the two conflicts here "WR". They are RW conflicts: R1(X), W2(X) and R2(X), W1(X). Its rule should read: if a WR conflict exists and the transaction that performs the read commits first, the schedule is not recoverable.
>
> **[Added]** The schedule still suffers from a lost update, since W2(X) overwrites W1(X). Recoverable does not mean serializable.

**[Added] A non-recoverable schedule:** W1(X); R2(X); C2; A1. T2 has committed after reading a value that no longer exists.

## Cascadeless schedule

In a recoverable schedule, no committed transaction ever needs to be rolled back. But **cascading rollback** can occur, when an uncommitted transaction has to be rolled back because it read an item from a transaction that failed.

**Example:** S: R1(X); W1(X); R2(X); R1(Y); W2(X); W1(Y); A1; A2

| T1 | T2 |
| --- | --- |
| R1(X) | |
| W1(X) | |
| | R2(X) |
| R1(Y) | |
| | W2(X) |
| W1(Y) | |
| A1 | |
| | A2 |

T2 reads X from T1, and T1 is then aborted, so T2 has to be rolled back. Cascading rollback can be quite time consuming, since numerous transactions can be rolled back.

A schedule is **cascadeless** if every transaction in it reads only items that were written by committed transactions. Then no cascading rollback occurs.

## Strict schedule

In a **strict schedule**, transactions can neither read nor write an item X until the last transaction that wrote X has committed or aborted.

**[Added]** Strict schedules simplify recovery: a write can be undone by restoring the old value of the item.

## Hierarchy

1. All strict schedules are cascadeless.
2. All cascadeless schedules are recoverable.

| | Reads uncommitted data | Overwrites uncommitted data |
| --- | --- | --- |
| Recoverable | Allowed, if the reader commits later | Allowed |
| Cascadeless | Not allowed | Allowed |
| Strict | Not allowed | Not allowed |

**[Added] Four concrete schedules on item `X`:**

| Class | Schedule | Why |
| --- | --- | --- |
| Non-recoverable | `W1(X); R2(X); W2(X); C2; A1` | `T2` reads dirty `X` from `T1` and commits before `T1` aborts |
| Recoverable (cascading) | `W1(X); R2(X); W2(X); C1; C2` | `T2` waits for `C1` before committing; if `T1` aborts, `T2` must also roll back |
| Cascadeless (not strict) | `W1(X); W2(X); C1; C2` | No dirty read; however `W2(X)` overwrites uncommitted `W1(X)`, breaking simple undo |
| Strict | `W1(X); C1; R2(X); W2(X); C2` | `T2` neither reads nor writes `X` until `T1` finishes |

## Key facts

- Strict ⊂ cascadeless ⊂ recoverable.
- Recoverability depends on the order of commits. Serializability does not.

## Commonly confused

- **Recoverable and serializable:** these are independent properties. A schedule can have either one without the other.

## Prerequisites

- [Schedules and Conflicts](./schedules-and-conflicts.md)
