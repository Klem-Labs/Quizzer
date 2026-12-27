---
title: Locks
subject: dbms
topic: concurrency-control
source: dbms notes.pdf
source_pages: [67, 68]
printed_pages: ["4.68", "4.69"]
status: in_review
---

# Locks

A **lock** guarantees exclusive use of a data item to a transaction. If transaction T1 holds a lock on a data item, then T2 does not have access to it. **[Added]** Shared locks, described below, relax this for reading.

A transaction acquires a lock prior to data access. The lock is released (unlocked) when the transaction is completed, so that another transaction can lock the data item. All lock information is managed by a **lock manager**, which is responsible for assigning and policing the locks.

## Lock granularity

Lock granularity indicates the level at which locking takes place.

| Level | What is locked | Effect on concurrency |
| --- | --- | --- |
| Database | The entire database | T1 and T2 cannot access the database concurrently, even if they use different tables. Suitable for batch processes, but not for online multiuser DBMSs. |
| Table | The entire table | Transactions can use different tables, but not different rows of the same table. |
| Page | An entire disk page (disk block) | Transactions can use the same table on different pages. |
| Row | A single row | Transactions can use different rows, even on the same page. |
| Field | A single field (attribute) in a row | Transactions can use the same row if they need different fields. Most flexible, but requires high overhead. |

> **[Corrected]** The source says that database-level locking is "not unsuitable" for online multiuser DBMSs. Its reasoning shows that "unsuitable" is meant.

**[Added]** Finer granularity gives more concurrency but more locking overhead.

## Lock types

### Binary locks

A binary lock has only two states: locked (1) or unlocked (0).

1. If an object is locked by a transaction, no other transaction can use that object.
2. If an object is unlocked, any transaction can lock it for its use.
3. A transaction must unlock the object after its termination.
4. Lock and unlock operations are scheduled automatically by the DBMS.

Binary locks are considered too restrictive. Two transactions that only want to read the same object cannot do so together, although no conflict is possible.

### Shared/exclusive locks

A lock can have three states: unlocked, shared (READ) and exclusive (WRITE).

| Shared lock | Exclusive lock |
| --- | --- |
| Concurrent transactions are granted READ access on the basis of a common lock. | Access is reserved for the transaction that locked the object. |
| Produces no conflict as long as the transactions are read only. | Must be used when the potential for conflict exists. |
| Issued when a transaction wants to read a data item and no exclusive lock is held on it. | Issued when a transaction wants to write a data item and no locks are held on it by any other transaction. |

**Compatibility** of a requested lock with one held by another transaction:

| Requested | Shared held | Exclusive held |
| --- | --- | --- |
| Shared | Granted | Not granted |
| Exclusive | Not granted | Not granted |

## Potential problems with locks

1. The resulting transaction schedule may not be serializable. This is solved by [two-phase locking](./two-phase-locking.md).
2. The schedule may create [deadlocks](./deadlocks.md). These are handled by detection and prevention techniques.

### Lock-upgrade deadlock example

**[Added]** Even two transactions accessing a single item `X` can deadlock (including under strict 2PL) when both acquire a shared lock and later try to upgrade to an exclusive lock:

| Step | `T1` | `T2` | Lock state of `X` |
| --- | --- | --- | --- |
| 1 | `S(X)` — granted | | Shared: `{T1}` |
| 2 | | `S(X)` — granted | Shared: `{T1, T2}` |
| 3 | `R1(X)` | `R2(X)` | Shared: `{T1, T2}` |
| 4 | `X(X)` (upgrade) — **waits** for `T2` | | Shared: `{T1, T2}`; `T1` waiting |
| 5 | | `X(X)` (upgrade) — **waits** for `T1` | **Deadlock:** `T1 ↔ T2` |

`T1` cannot upgrade while `T2` holds `S(X)`, and `T2` cannot upgrade while `T1` holds `S(X)`.

## Key facts

- Only shared locks are compatible with each other.
- Coarse locks have low overhead and low concurrency.
- Locking alone does not guarantee serializability.

## Commonly confused

- **Page and row level:** two rows on the same page can be locked by different transactions only with row-level locking.

## Prerequisites

- [Problems of Concurrent Execution](../transactions/concurrency-problems.md)
