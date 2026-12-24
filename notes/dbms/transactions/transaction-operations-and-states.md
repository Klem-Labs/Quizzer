---
title: Transaction Operations and States
subject: dbms
topic: transactions
source: dbms notes.pdf
source_pages: [66, 67]
printed_pages: ["4.67", "4.68"]
status: in_review
---

# Transaction Operations and States

## Transaction processing systems

These are systems with large databases and hundreds of concurrent users that are executing database transactions, such as banking, credit card processing, stock markets and supermarket checkout. They require high availability and fast response time.

## Basic operations

A transaction includes one or more database access operations: insertion, deletion, modification or retrieval. The basic operations are:

- `read_item(X)`: reads a database item named X into a program variable, also named X.
- `write_item(X)`: writes the value of program variable X into the database item named X.

**Steps of `read_item(X)`:**

1. Find the address of the disk block that contains item X.
2. Copy that disk block into a buffer in main memory, if it is not already there.
3. Copy item X from the buffer to the program variable X.

**Steps of `write_item(X)`:**

1. Find the address of the disk block that contains item X.
2. Copy that disk block into a buffer in main memory, if it is not already there.
3. Copy item X from the program variable X into its correct location in the buffer.
4. Store the updated block from the buffer back to disk.

Step 4 actually updates the database on disk. When to store back a modified block is decided by the recovery manager of the DBMS, in cooperation with the operating system.

## Operations tracked for recovery

| Operation | Meaning |
| --- | --- |
| BEGIN_TRANSACTION | Marks the beginning of execution |
| READ / WRITE | Read or write operations on the database items |
| END_TRANSACTION | READ and WRITE operations have ended |
| COMMIT_TRANSACTION | Successful end. Changes can be safely committed and will not be undone. |
| ROLLBACK (ABORT) | Unsuccessful end. Any changes must be undone. |

## Transaction states

![Active moves to partially committed on END, then to committed on COMMIT; active and partially committed move to failed on ABORT; committed and failed move to terminated](./assets/transaction-states.svg)

The state labelled "PARTIALLY" in the figure is partially committed.

1. **Active:** entered immediately after the transaction starts. It can issue READ and WRITE operations.
2. **Partially committed:** entered when the transaction ends its last operation.
3. **Committed:** entered at the commit point, when all operations have been executed successfully and their effect has been recorded in the log. The effect is then permanent.
4. **Failed:** entered if the transaction is aborted during its active state, **[Added]** or while partially committed, as the figure shows. It may have to be rolled back to undo its WRITE operations.
5. **Terminated:** the transaction leaves the system.

## Key facts

- `write_item(X)` changes the buffer first. The disk may be updated later.
- A transaction can fail from the active or the partially committed state.
- After the commit point a transaction is never rolled back.

## Commonly confused

- **Partially committed and committed:** a partially committed transaction has finished its operations but can still fail.

## Prerequisites

- [Transactions and ACID Properties](./transaction-basics.md)
