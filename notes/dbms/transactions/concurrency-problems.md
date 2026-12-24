---
title: Problems of Concurrent Execution
subject: dbms
topic: transactions
source: dbms notes.pdf
source_pages: [64, 65, 66]
printed_pages: ["4.65", "4.66", "4.67"]
status: in_review
---

# Problems of Concurrent Execution

**Concurrency control** is the coordination of the simultaneous execution of transactions in a multiuser database system. Its objective is to ensure the serializability of transactions. Without it, simultaneous execution over a shared database can create data integrity and consistency problems. The three main ones are lost updates, uncommitted data and inconsistent retrievals.

The first two examples use a product whose quantity on hand, PROD_QOH, is 35:

| Transaction | Computation |
| --- | --- |
| T1: purchase 100 units | PROD_QOH = PROD_QOH + 100 |
| T2: sell 30 units | PROD_QOH = PROD_QOH − 30 |

Serial execution gives the correct answer, 35 + 100 − 30 = 105.

## Lost updates

T2 reads PROD_QOH before T1 has committed its update. **[Added]** The sequence is:

| Step | T1 | T2 | Value on disk |
| --- | --- | --- | --- |
| 1 | Read 35 | | 35 |
| 2 | | Read 35 | 35 |
| 3 | 35 + 100 | | 35 |
| 4 | | 35 − 30 | 35 |
| 5 | Write 135 | | 135 |
| 6 | | Write 5 | 5 |

T1's value of 135 is promptly overwritten by T2. The addition of 100 units is lost.

> **[Corrected]** The source says that T2 "still operates on the value 135". T2 operates on the old value 35, which is why the update is lost.

## Uncommitted data

This problem occurs when T1 is rolled back after T2 has already accessed T1's uncommitted data. It violates the isolation property. **[Added]** It is also called a **dirty read**.

If T1 is rolled back, the correct answer is 35 − 30 = 5. **[Added]** The problem arises in this sequence:

| Step | T1 | T2 | Value on disk |
| --- | --- | --- | --- |
| 1 | Read 35 | | 35 |
| 2 | Write 135 | | 135 |
| 3 | | Read 135 | 135 |
| 4 | ROLLBACK | | 35 |
| 5 | | Write 135 − 30 = 105 | 105 |

The result is 105 instead of 5.

## Inconsistent retrievals

This problem occurs when a transaction calculates a summary (aggregate) function over a set of data while other transactions are updating the data. It may read some data before they are changed and other data after.

**Example:** T1 calculates the total PROD_QOH of all products. At the same time, T2 corrects a typing error by subtracting 30 from product 345TYX and adding 30 to product 125TYZ.

T2 does not change the total, which is 455. But T1 computes 485. **[Added]** It read 345TYX before the subtraction and 125TYZ after the addition, so 30 units were counted twice.

## Key facts

- Lost update: two transactions read the same old value and both write.
- Uncommitted data: a transaction reads a value that is later rolled back.
- Inconsistent retrieval: an aggregate mixes old and new values.

## Commonly confused

- **[Added] Unrepeatable read and phantom:** an unrepeatable read is the same row giving different values when read twice in one transaction. A phantom is a new row appearing when the same query is repeated.

## Prerequisites

- [Transactions and ACID Properties](./transaction-basics.md)
