---
title: Transactions and ACID Properties
subject: dbms
topic: transactions
source: dbms notes.pdf
source_pages: [64, 65]
printed_pages: ["4.65", "4.66"]
status: in_review
---

# Transactions and ACID Properties

A **transaction** is a logical unit of work that must be either entirely completed or aborted. No intermediate states are acceptable. It begins with BEGIN TRANSACTION and ends with COMMIT or ROLLBACK.

A transaction does not necessarily involve a single database operation. Most real-world transactions are formed by two or more **database requests**. A database request is the equivalent of a single SQL statement, and each one generates several input/output operations.

A transaction that changes the contents of a database must alter it from one consistent state to another. A **consistent database state** is one in which all data integrity constraints are satisfied.

## Examples

**1. Checking an account balance.** This is a transaction even though it changes nothing, because it accesses the database:

```sql
SELECT acc_num, acc_balance
FROM   checkacc
WHERE  acc_num = '0908110638';
```

**2. Registering a credit sale** of 100 units of product X to customer Y for $500:

```sql
UPDATE product
SET    prod_qoh = prod_qoh - 100
WHERE  prod_code = 'X';

UPDATE acct_receivable
SET    acct_balance = acct_balance + 500
WHERE  acct_num = 'Y';

COMMIT;
```

Both updates must be completed to represent the real sale. If only one is executed, the database is inconsistent, and the DBMS must be able to recover it to a previous consistent state.

> **[Corrected]** The source prints `PROD_QOH_100` for `PROD_QOH - 100`, and sets the column ACCT_RECEIVABLE from ACCT_BALANCE. Both sides must be the same column.

## Writing updates to disk

In the scheme that the source describes:

1. Updates are kept in main memory buffers and not written to disk until the transaction commits. If the transaction fails, there is no need to **undo** any disk updates.
2. Updates are physically written to disk as part of the COMMIT request. If the system crashes afterwards, there is no need to **redo** any disk updates.

> **[Added]** Most real systems do neither strictly. They use write-ahead logging: the log record is written to disk before the data, and recovery uses the log to undo uncommitted changes and redo committed ones.

## ACID properties

| Property | Meaning |
| --- | --- |
| **Atomicity** | All operations of a transaction must be completed. If not, the transaction is aborted. It is a single, logical unit of work. |
| **Consistency** | **[Added]** A transaction takes the database from one consistent state to another. |
| **Isolation** | Data used during the execution of a transaction cannot be used by a second transaction until the first one is completed. |
| **Durability** | When a transaction is completed, the consistent state that it reaches cannot be lost, even in the event of a system failure. |

> **[Corrected]** Under consistency, the source says that concurrent transactions are treated as though they were executed in serial order. That is **serializability**, which belongs to isolation.

**[Added]** The components usually responsible are recovery management for atomicity and durability, concurrency control for isolation, and the integrity constraints together with the application program for consistency.

## Transaction management with SQL

The ISO standard defines a transaction model based on COMMIT and ROLLBACK. An SQL transaction begins automatically with a transaction-initiating statement such as SELECT, INSERT or UPDATE. Its changes are not visible to other concurrent transactions until it completes.

A transaction continues until one of four events occurs:

1. A **COMMIT** statement ends the transaction successfully and makes the changes permanent. A new transaction starts with the next transaction-initiating statement.
2. A **ROLLBACK** statement aborts the transaction and undoes its changes.
3. For programmatic SQL, **successful program termination** ends the final transaction successfully, even without a COMMIT.
4. For programmatic SQL, **abnormal program termination** aborts the transaction, equivalent to ROLLBACK.

> **[Corrected]** The source says "four events" but lists only three. ROLLBACK is the missing one.

## Key facts

- A transaction is all or nothing.
- ACID stands for atomicity, consistency, isolation and durability.
- Even a read-only query is a transaction.

## Commonly confused

- **Atomicity and durability:** atomicity concerns transactions that fail before commit. Durability concerns transactions that have committed.

## Prerequisites

- [SQL Basics](../sql/sql-basics.md)
