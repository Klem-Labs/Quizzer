---
title: Transactions and Isolation
subject: system-design
topic: distributed-data
source: "Designing Data-Intensive Applications (Kleppmann)"
source_pages: [236, 237, 238, 239, 240, 241, 242, 243, 244, 245, 246, 247, 248, 249, 250, 251, 252, 253, 254, 255, 256, 257, 258, 259, 260, 261, 262, 263, 264, 265, 266, 267, 268, 269, 270, 271, 272, 273, 274, 275, 276, 277, 278, 279]
printed_pages: ["214", "215", "216", "217", "218", "219", "220", "221", "222", "223", "224", "225", "226", "227", "228", "229", "230", "231", "232", "233", "234", "235", "236", "237", "238", "239", "240", "241", "242", "243", "244", "245", "246", "247", "248", "249", "250", "251", "252", "253", "254", "255", "256", "257"]
status: in_review
---

# Transactions and Isolation

> **Interview focus:** Which anomaly does each isolation level allow? Expect "two users book the last seat" and "what does your database actually do by default?"

A transaction is an envelope: either **everything** inside is delivered, or nothing is. States, ACID and basic anomalies are covered in [Transactions and ACID Properties](../../dbms/transactions/transaction-basics.md) and [Problems of Concurrent Execution](../../dbms/transactions/concurrency-problems.md). This note is about what real databases promise, and how your design should respond.

## ACID, read carefully

| Letter | Usual summary | The nuance |
| --- | --- | --- |
| **A**tomicity | All or nothing | Really "**abortability**": on an error, everything is undone and you can retry |
| **C**onsistency | Valid data | Mostly **your** job. The database only checks the constraints you declare |
| **I**solation | As if alone | Most databases give **less** than this by default |
| **D**urability | Saved forever | No absolute promise. Disks fail, so replicate too |

**One object or many?** Nearly every database makes a write to **one** row or document atomic. Real transactions cover **several** objects, such as an email plus an unread counter.

**Retrying is not free of traps.** If the commit succeeded but the reply was lost, a retry does the work twice. Retry only temporary errors, limit the attempts, and make the operation safe to repeat ([Delivery Semantics and Reliability](../queues-and-stream-processing/delivery-semantics-and-reliability.md)).

## Isolation levels

| Level | Dirty read | Read skew | Lost update | Write skew |
| --- | --- | --- | --- | --- |
| **Read committed** | Prevented | Possible | Possible | Possible |
| **Snapshot isolation** | Prevented | Prevented | Depends on the database | **Possible** |
| **Serializable** | Prevented | Prevented | Prevented | Prevented |

**[Added]** **Names lie.** PostgreSQL's "repeatable read" is snapshot isolation. Oracle's "serializable" is also just snapshot isolation. PostgreSQL defaults to read committed, and MySQL InnoDB to repeatable read, which does **not** detect lost updates. Always check the manual.

### Read committed

You only see committed data and only overwrite committed data. Writers take row locks, and readers get the old value until the commit.

### Snapshot isolation

Asha has 500 in each of two accounts. She looks while 100 is being moved and sees 500 + 400 = 900. Money seems to have vanished. This is **read skew**. Harmless on a refresh, but terrible for a backup or a report that takes an hour.

With snapshot isolation, a transaction sees the database **as it was when the transaction began**, like a photograph. It is built with **MVCC** (multi-version concurrency control): the database keeps several versions of each row, each tagged with the transaction that made it.

> **Readers never block writers, and writers never block readers.**

Old versions are cleaned up later. That is what PostgreSQL's `VACUUM` does.

## Lost updates

Two people read a counter at 42. Both add 1. Both write 43. One update is lost. Fixes, best first:

```sql
-- 1. Atomic update: let the database do the maths
UPDATE counters SET value = value + 1 WHERE id = 7;

-- 2. Lock the row you are about to change
SELECT * FROM seats WHERE id = 12 FOR UPDATE;

-- 3. Compare-and-set with a version column (optimistic locking)
UPDATE pages SET body = '...', version = 6 WHERE id = 3 AND version = 5;
```

For the third, if 0 rows changed, somebody was faster: reload and try again. Some databases, including PostgreSQL at repeatable read, also **detect** lost updates and abort one transaction.

With several leaders or no leader, locks do not help, because there is no single current copy. See [Multi-Leader and Leaderless Replication](./multi-leader-and-leaderless-replication.md).

## Write skew and phantoms

A hospital needs at least one doctor on call. Alice and Bob are both on call, and both feel ill.

| Alice's transaction | Bob's transaction |
| --- | --- |
| Count on call: 2, so it is fine | Count on call: 2, so it is fine |
| Set Alice to off call | Set Bob to off call |
| Commit | Commit |

Now nobody is on call. They changed **different rows**, so no lost update was detected. That is **write skew**: read something, decide, write, and by then your reason is no longer true.

Same pattern: booking a room, claiming a username, spending the same balance twice.

Often the check is for **rows that do not exist** ("no booking at 3 p.m."). There is nothing to lock. A write that changes the result of somebody else's search is called a **phantom**.

**Fixes:**

- A **unique constraint**, if the rule fits one. Perfect for usernames and for `UNIQUE (seat_id, show_id)`.
- `SELECT ... FOR UPDATE` on the rows you relied on, if they exist.
- **Serializable** isolation.
- As a last resort, create rows just to lock them, such as one row per room and time slot.

## Three ways to be serializable

| | Serial execution | Two-phase locking (2PL) | Serializable snapshot isolation (SSI) |
| --- | --- | --- | --- |
| Idea | One transaction at a time, on one thread | Readers and writers block each other | Run freely, check at commit |
| Style | No concurrency | **Pessimistic** | **Optimistic** |
| Good when | Transactions are tiny and data fits in memory | Conflicts are frequent | Conflicts are rare |
| Weakness | One CPU core per partition | Waiting, deadlocks, unstable latency | Many aborts under heavy contention |
| Example | VoltDB, Redis scripts | MySQL serializable | PostgreSQL serializable |

2PL needs **index-range locks** to stop phantoms: it locks "room 5, 3 to 4 p.m." even though no booking exists yet. Details are in [Two-phase Locking](../../dbms/concurrency-control/two-phase-locking.md).

## The last-seat question

**[Added]** A strong answer:

1. Put `UNIQUE (show_id, seat_id)` on bookings. The database then makes a double booking impossible.
2. While the user pays, **hold** the seat: `status = 'held'`, `held_until = now() + 5 minutes`.
3. Confirm with a conditional update, and check that one row changed.
4. Do not keep a database lock open while a person types in card details.

## Key facts

- Atomicity means a failed transaction leaves nothing behind.
- Read committed prevents dirty reads but allows read skew and lost updates.
- Snapshot isolation reads from a fixed point in time, and is implemented with MVCC.
- Write skew happens when two transactions read the same data and update different rows.
- Serializable isolation prevents all of these anomalies.
- 2PL is pessimistic and blocks. SSI is optimistic and aborts at commit.
- A unique constraint is often the simplest cure for double booking.

## Commonly confused

- **Lost update vs write skew:** In a lost update, both change the same row. In write skew, they change different rows after reading the same data.
- **Snapshot isolation vs serializable:** Snapshot isolation still allows write skew. Serializable does not.
- **2PL vs 2PC:** Two-phase locking gives isolation inside a database. Two-phase commit makes several nodes commit together.
- **Atomicity vs isolation:** Atomicity deals with failures. Isolation deals with other transactions running at the same time.
- **Optimistic vs pessimistic locking:** Optimistic checks for conflicts at the end. Pessimistic blocks others from the start.

## Prerequisites

- [Transactions and ACID Properties](../../dbms/transactions/transaction-basics.md)
- [Problems of Concurrent Execution](../../dbms/transactions/concurrency-problems.md)
- [Two-phase Locking](../../dbms/concurrency-control/two-phase-locking.md)
- [Replication](./replication.md)
