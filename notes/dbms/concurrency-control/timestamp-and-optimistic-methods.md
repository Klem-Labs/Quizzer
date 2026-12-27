---
title: Timestamp and Optimistic Methods
subject: dbms
topic: concurrency-control
source: dbms notes.pdf
source_pages: [69, 70]
printed_pages: ["4.70", "4.71"]
status: in_review
---

# Timestamp and Optimistic Methods

## Timestamping

The timestamping approach assigns a global, unique timestamp to each transaction. The timestamp produces an explicit order in which transactions are submitted to the DBMS. Timestamps must have two properties:

1. **Uniqueness** ensures that no equal timestamp values can exist.
2. **Monotonicity** ensures that timestamp values always increase.

All database operations within the same transaction must have the same timestamp. The DBMS executes conflicting operations in timestamp order, thereby ensuring serializability. If two transactions conflict, one is often stopped, rescheduled and assigned a new timestamp value.

### Basic timestamp ordering

**[Added]** For each item X the DBMS keeps two values:

- read_TS(X), the largest timestamp of any transaction that has read X
- write_TS(X), the largest timestamp of any transaction that has written X

| Operation by T | Condition | Action |
| --- | --- | --- |
| Read X | TS(T) < write_TS(X) | Abort T, since a younger transaction has already written X |
| Read X | Otherwise | Read, and set read_TS(X) to the larger of read_TS(X) and TS(T) |
| Write X | TS(T) < read_TS(X) or TS(T) < write_TS(X) | Abort T |
| Write X | Otherwise | Write, and set write_TS(X) = TS(T) |

**[Added] Thomas' write rule:** if TS(T) ≥ read_TS(X) but TS(T) < write_TS(X), the write is obsolete and is ignored instead of aborting T.

**[Added] Trace:** Let `TS(T1) = 10`, `TS(T2) = 20`, initially `read_TS(X) = 0`, `write_TS(X) = 0`:

| Step | Operation | `read_TS(X)` | `write_TS(X)` | Basic TO | Thomas' write rule |
| --- | --- | --- | --- | --- | --- |
| 1 | `T1: R(X)` | 10 | 0 | Allowed | Allowed |
| 2 | `T2: W(X)` | 10 | 20 | Allowed (`20 ≥ 10, 20 ≥ 0`) | Allowed |
| 3 | `T1: W(X)` | 10 | 20 | **Abort `T1`** (`10 < 20`) | **Ignore `W1(X)`** (`10 ≥ 10` and `10 < 20`); `T1` continues |

Ignoring `W1(X)` gives the same final state as the serial order `T1 → T2`, where `T2`'s write would have overwritten `T1`'s anyway.

## Optimistic methods

Optimistic methods are based on the assumption that the majority of database operations do not conflict. A transaction is executed without restrictions until it is committed. Each transaction moves through two or three phases:

1. **Read phase:** the transaction reads the database, executes the needed computations, and makes the updates to a private copy of the database values.
2. **Validation phase:** the transaction is validated to ensure that its changes will not affect the integrity and consistency of the database. If the test is positive, it goes to the write phase. If it is negative, the transaction is restarted and its changes are discarded.
3. **Write phase:** the changes are permanently applied to the database.

**[Added]** A read-only transaction has only the first two phases.

## Comparison

**[Added]**

| | Two-phase locking | Timestamp ordering | Optimistic |
| --- | --- | --- | --- |
| On a conflict | Wait | Abort and restart | Abort at validation |
| Deadlock possible | Yes | No | No |
| Serial order follows | Lock points | Timestamps | Validation order |
| Best suited to | Frequent conflicts | Short transactions | Rare conflicts, mostly reads |

## Key facts

- Timestamps are unique and monotonically increasing.
- Timestamp and optimistic methods use no locks for waiting, so they are free from deadlock.
- Optimistic phases are read, validation and write.

## Commonly confused

- **Restart timestamps:** in timestamp ordering, a restarted transaction gets a new timestamp. In [wait-die and wound-wait](./deadlocks.md#prevention-schemes-based-on-timestamps), it keeps the old one.

## Prerequisites

- [Two-phase Locking](./two-phase-locking.md)
