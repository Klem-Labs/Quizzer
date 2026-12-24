---
title: Two-phase Locking
subject: dbms
topic: concurrency-control
source: dbms notes.pdf
source_pages: [68, 69, 70]
printed_pages: ["4.69", "4.70", "4.71"]
status: in_review
---

# Two-phase Locking

The **two-phase locking (2PL)** protocol defines how transactions acquire and relinquish locks. It guarantees serializability, but it does **not** prevent deadlocks.

## Phases

1. In the **growing phase**, a transaction acquires all the required locks without unlocking any data. Once all locks have been acquired, the transaction is at its **lock point**.
2. In the **shrinking phase**, a transaction releases all locks and cannot obtain any new lock.

## Rules

1. Two transactions cannot have conflicting locks.
2. No unlock operation can precede a lock operation in the same transaction.
3. No data are affected until all locks are obtained, that is, until the transaction is at its lock point.

> **[Added]** Basic 2PL requires only rules 1 and 2. A transaction may read and write items it has already locked while still acquiring others. Rule 3 describes a stricter variant.

## Two-phase locking theorem

If all transactions obey the two-phase locking protocol, then all possible interleaved schedules are serializable. **[Added]** The transactions are serialized in the order of their lock points.

> **[Added]** The reverse is not true. Some serializable schedules cannot be produced by 2PL.

## Example

**[Added]**

| Step | Two-phase | Not two-phase |
| --- | --- | --- |
| 1 | Lock X | Lock X |
| 2 | Lock Y (lock point) | Unlock X |
| 3 | Unlock X | Lock Y (a lock after an unlock) |
| 4 | Unlock Y | Unlock Y |

## Variants

**[Added]**

| Variant | Rule | Deadlock possible | Cascading rollback possible |
| --- | --- | --- | --- |
| Basic | No lock after the first unlock | Yes | Yes |
| Conservative (static) | All locks are obtained before the transaction starts | No | Yes |
| Strict | Exclusive locks are held until commit or abort | Yes | No |
| Rigorous | All locks are held until commit or abort | Yes | No |

## Key facts

- After releasing any lock, a transaction never acquires another.
- 2PL guarantees conflict serializability, not freedom from deadlock.

## Commonly confused

- **[Added] Two-phase locking and two-phase commit:** 2PL is for concurrency control. Two-phase commit is for the atomic commit of distributed transactions.

## Prerequisites

- [Locks](./locks.md)
- [Serializability](../serializability/serializability.md)
