---
title: SQL Joins
subject: dbms
topic: sql
source: dbms notes.pdf
source_pages: [30, 31]
printed_pages: ["4.31", "4.32"]
status: in_review
---

# SQL Joins

A join is used to get data from two or more tables, which appear as a single table after joining. It combines columns by using values common to both tables. Joining a table to itself is known as a **self join**.

Types of join:

1. Inner join, including the natural join
2. Outer join: left, right and full

The first examples use these tables:

**Class**

| SID | Name |
| --- | --- |
| 11 | Ana |
| 12 | Bala |
| 13 | Sudha |
| 14 | Adam |

**Info**

| SID | City |
| --- | --- |
| 11 | Bangalore |
| 12 | Delhi |
| 13 | Hyderabad |

## Inner join (equijoin)

The result contains the matching tuples, depending on the equality condition in the query.

```sql
SELECT *
FROM   class INNER JOIN info
ON     class.sid = info.sid;
```

| SID | Name | SID | City |
| --- | --- | --- | --- |
| 11 | Ana | 11 | Bangalore |
| 12 | Bala | 12 | Delhi |
| 13 | Sudha | 13 | Hyderabad |

> **[Corrected]** The source writes the join condition with WHERE. In standard SQL, INNER JOIN takes its condition in an ON clause.
>
> **[Added]** An inner join may use any condition. It is an equijoin only when the condition uses equality.

## Natural join

A natural join is an inner join based on the columns that have the same name and data type in both tables. The common column appears once.

```sql
SELECT * FROM class NATURAL JOIN info;
```

| SID | Name | City |
| --- | --- | --- |
| 11 | Ana | Bangalore |
| 12 | Bala | Delhi |
| 13 | Sudha | Hyderabad |

**Dangling tuples** are tuples that have no match and are missing from the result. Here there is one: (14, Adam).

## Left outer join

It returns all the tuples of the left table, with the matched data of the right table, and NULL for the right table's columns where there is no match.

```sql
SELECT * FROM class LEFT OUTER JOIN info USING (sid);
```

| SID | Name | City |
| --- | --- | --- |
| 11 | Ana | Bangalore |
| 12 | Bala | Delhi |
| 13 | Sudha | Hyderabad |
| 14 | Adam | NULL |

> **[Corrected]** The source writes `ON (class.SID = Info.SID)` in its outer joins but shows SID once. With ON, `SELECT *` returns both SID columns. USING returns one.

The remaining examples use these tables:

**Class1**

| SID | Name |
| --- | --- |
| 16 | Arun |
| 17 | Kamal |

**Info1**

| SID | City |
| --- | --- |
| 16 | Chennai |
| 18 | Noida |

> **[Corrected]** The source prints 17 as the second SID of Info1, but both of its results use 18.

## Right outer join

It returns all the tuples of the right table, with NULL for the left table's columns where there is no match.

```sql
SELECT * FROM class1 RIGHT OUTER JOIN info1 USING (sid);
```

| SID | Name | City |
| --- | --- | --- |
| 16 | Arun | Chennai |
| 18 | NULL | Noida |

## Full outer join

It returns the matched tuples, plus the remaining rows of both tables.

```sql
SELECT * FROM class1 FULL OUTER JOIN info1 USING (sid);
```

| SID | Name | City |
| --- | --- | --- |
| 16 | Arun | Chennai |
| 17 | Kamal | NULL |
| 18 | NULL | Noida |

> **[Added]** MySQL has no FULL OUTER JOIN. It is written there as a UNION of a left and a right outer join.

## Outer join filter trap: ON vs WHERE

**[Added]** Using the `Class` and `Info` tables above, compare filtering `i.city = 'Delhi'` inside `WHERE` versus inside `ON`:

**Trap — filter in `WHERE` (turns the LEFT JOIN into an INNER JOIN):**

```sql
SELECT c.sid, c.name, i.city
FROM   class c LEFT JOIN info i
ON     c.sid = i.sid
WHERE  i.city = 'Delhi';
```

| SID | Name | City |
| --- | --- | --- |
| 12 | Bala | Delhi |

`WHERE` runs after the join. Rows padded with `NULL` (like Adam) fail `NULL = 'Delhi'` and are dropped.

**Fix — filter in `ON` (preserves all left rows):**

```sql
SELECT c.sid, c.name, i.city
FROM   class c LEFT JOIN info i
ON     c.sid = i.sid AND i.city = 'Delhi';
```

| SID | Name | City |
| --- | --- | --- |
| 11 | Ana | NULL |
| 12 | Bala | Delhi |
| 13 | Sudha | NULL |
| 14 | Adam | NULL |

## Key facts

- An inner join drops dangling tuples. Outer joins keep them and pad with NULL.
- A natural join shows the common column once.

## Commonly confused

- **[Added] ON and WHERE in outer joins:** a condition on the right table placed in WHERE removes the NULL rows of a left join and turns it into an inner join. Placed in ON, it keeps them.

## Prerequisites

- [SELECT Queries](./select-queries.md)
- [Cartesian Product, Join and Division](../relational-algebra/cartesian-product-join-and-division.md)
