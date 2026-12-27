---
title: Aggregate Functions
subject: dbms
topic: sql
source: dbms notes.pdf
source_pages: [23]
printed_pages: ["4.24"]
status: in_review
---

# Aggregate Functions

Aggregate functions operate on the multiset of values of a column and return a single value. SQL supports COUNT, SUM, AVG, MAX, MIN, EVERY and ANY.

## Rules

1. The argument can be preceded by DISTINCT, for example `SUM(DISTINCT column_name)`, to eliminate duplicates before the aggregation. For MAX, MIN, EVERY and ANY, DISTINCT has no effect.
2. `COUNT(*)` counts all rows in a table without any duplicate elimination. DISTINCT is not allowed with it.
3. NULLs in the argument column are eliminated before the aggregation, whether or not DISTINCT is specified. The exception is `COUNT(*)`, where rows with nulls are counted.
4. If nothing is left after NULLs are eliminated, COUNT returns zero. The other operators return NULL.

> **[Added]** Example: for a column with the values 10, 10, 20 and NULL:
>
> | Expression | Result |
> | --- | --- |
> | `COUNT(*)` | 4 |
> | `COUNT(x)` | 3 |
> | `COUNT(DISTINCT x)` | 2 |
> | `SUM(x)` | 40 |
> | `SUM(DISTINCT x)` | 30 |
> | `AVG(x)` | 40 / 3 ≈ 13.33 |

## Examples

**1.** Find the average account balance at the Perryridge branch.

```sql
SELECT AVG(balance) FROM account WHERE branch_name = 'Perryridge';
```

**2.** Find the number of tuples in the customer relation.

```sql
SELECT COUNT(*) FROM customer;
```

**3.** Find the number of depositors for each branch.

```sql
SELECT branch_name, COUNT(DISTINCT customer_name)
FROM   depositor, account
WHERE  depositor.account_no = account.account_no
GROUP BY branch_name;
```

DISTINCT is needed because a customer may have several accounts at the same branch.

## GROUP BY and HAVING

**[Added]** GROUP BY divides the rows into groups with equal values, and the aggregate is computed once for each group. HAVING filters groups, as WHERE filters rows:

```sql
SELECT branch_name, AVG(balance)
FROM   account
GROUP BY branch_name
HAVING AVG(balance) > 1200;
```

**[Added] Worked example — `WHERE` vs `HAVING` order of evaluation:** Given **account**:

| acc_no | branch_name | balance |
| --- | --- | --- |
| 1 | Downtown | 500 |
| 2 | Downtown | 1500 |
| 3 | Brighton | 1100 |
| 4 | Brighton | 1300 |
| 5 | Mianus | 800 |
| 6 | Mianus | 1800 |

```sql
-- HAVING only: averages all rows per branch first
SELECT branch_name, AVG(balance) AS avg_bal
FROM   account
GROUP BY branch_name
HAVING AVG(balance) > 1200;
```

| branch_name | avg_bal |
| --- | --- |
| Mianus | 1300 |

```sql
-- WHERE + HAVING: drops rows < 1000 BEFORE grouping, changing the averages
SELECT branch_name, AVG(balance) AS avg_bal
FROM   account
WHERE  balance >= 1000
GROUP BY branch_name
HAVING AVG(balance) > 1200;
```

| branch_name | avg_bal |
| --- | --- |
| Downtown | 1500 |
| Mianus | 1800 |

Downtown (`(500 + 1500) / 2 = 1000`) failed `HAVING` in the first query, but once `WHERE` removes `500`, its average becomes `1500` and it passes. Brighton stays excluded because `1200` is not strictly greater than `1200`.

## Key facts

- All aggregates except `COUNT(*)` ignore NULLs.
- On an empty set, COUNT gives 0 and the others give NULL.
- **[Added]** Every non-aggregated column in the SELECT list should appear in GROUP BY.

## Commonly confused

- **`COUNT(*)` and `COUNT(column)`:** the second skips rows where the column is NULL.
- **[Added] WHERE and HAVING:** WHERE is applied before grouping and cannot contain aggregates. HAVING is applied after grouping.

## Prerequisites

- [SELECT Queries](./select-queries.md)
