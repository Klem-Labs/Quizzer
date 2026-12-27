---
title: Nested Queries
subject: dbms
topic: sql
source: dbms notes.pdf
source_pages: [23, 24]
printed_pages: ["4.24", "4.25"]
status: in_review
---

# Nested Queries

Some queries require that existing values in the database be fetched and then used in a comparison condition. They can be formulated with **nested queries**, which are complete SELECT–FROM–WHERE blocks within the WHERE clause of another query, called the **outer query**.

The examples use this schema:

```text
EMPLOYEE             (FNAME, INITIAL, LNAME, ENO, DOB, ADDRESS, SALARY, DNO)
DEPARTMENT           (DNAME, DNO, MANAGER_NO)
DEPARTMENT_LOCATIONS (DNO, D_LOCATION)
PROJECT              (PNAME, PNO, P_LOCATION, DNO)
WORKS_ON             (ENO, PNO, HOURS)
```

## IN operator

`IN` compares a value v with a set of values V and evaluates to TRUE if v is one of the elements in V.

**Example 1:** Select the numbers of projects that have a Ramya involved as manager or as worker.

```sql
SELECT DISTINCT pno
FROM   project
WHERE  pno IN (SELECT p.pno
               FROM   project p, department d, employee e
               WHERE  p.dno = d.dno
                 AND  d.manager_no = e.eno
                 AND  e.lname = 'Ramya')
   OR  pno IN (SELECT w.pno
               FROM   works_on w, employee e
               WHERE  w.eno = e.eno
                 AND  e.lname = 'Ramya');
```

The first nested query selects the projects that have a Ramya involved as manager. The second selects those that have a Ramya involved as worker.

> **[Corrected]** The source describes both nested queries but prints only the first.

If a nested query returns a single value, it is permissible to use = instead of IN. In general, a nested query returns a table, which is a set or multiset of tuples.

**Example 2:** SQL allows tuples of values in comparisons by placing them within parentheses.

```sql
SELECT DISTINCT eno
FROM   works_on
WHERE  (pno, hours) IN (SELECT pno, hours
                        FROM   works_on
                        WHERE  eno = 929);
```

This selects the employees who work the same (project, hours) combination on some project that employee 929 works on. The nested query must return union compatible tuples.

## Correlated nested queries

An ordinary nested query is evaluated once, and the resulting values are substituted into the WHERE clause of the outer query.

In a **correlated nested query**, the inner query depends on the outer query for its value:

1. It contains a reference to a table that appears in the outer query.
2. It is executed repeatedly, once for each row considered by the outer query.
3. It is evaluated from outside to inside.

**Example:**

```sql
SELECT *
FROM   table1
WHERE  col1 >= ALL (SELECT col1
                    FROM   table2
                    WHERE  table2.col2 = table1.col2);
```

The subquery refers to `table1.col2`, although its FROM clause does not mention table1. SQL looks outside the subquery and finds table1 in the outer query.

Suppose table1 contains a row with col1 = 3 and col2 = 4, and table2 contains a row with col1 = 5 and col2 = 4:

1. In the subquery, `table2.col2 = table1.col2` is 4 = 4, which is true, so the subquery returns 5.
2. The outer condition is 3 ≥ 5, which is false. So this row of table1 is not selected.

> **[Added]** If the subquery returns no rows, `>= ALL` is true and `>= ANY` is false.

## EXISTS

**[Added]** `EXISTS (subquery)` is true if the subquery returns at least one row. It is usually correlated:

```sql
SELECT e.fname FROM employee e
WHERE EXISTS (SELECT * FROM department d WHERE d.manager_no = e.eno);
```

This returns the employees who manage a department.

## NOT IN with NULL vs NOT EXISTS

**[Added]** Given **emp** `{(1, 'Ana'), (2, 'Bala'), (3, 'Sudha')}` and **mgr** `{(1), (NULL)}`:

```sql
-- Returns 0 rows because of NULL in the subquery!
SELECT eno, name
FROM   emp
WHERE  eno NOT IN (SELECT eno FROM mgr);
```

`2 NOT IN (1, NULL)` expands to `2 <> 1 AND 2 <> NULL`, which evaluates to `TRUE AND UNKNOWN = UNKNOWN`, so **no rows are returned**.

| ENO | Name |
| --- | --- |
| *(0 rows)* | |

Use **`NOT EXISTS`** (or add `WHERE eno IS NOT NULL` inside `NOT IN`):

```sql
SELECT e.eno, e.name
FROM   emp e
WHERE  NOT EXISTS (SELECT 1 FROM mgr m WHERE m.eno = e.eno);
```

| ENO | Name |
| --- | --- |
| 2 | Bala |
| 3 | Sudha |

## Key facts

- A non-correlated subquery runs once. A correlated subquery logically runs once per outer row.
- `= ANY` is the same as IN. **[Added]** `<> ALL` is the same as NOT IN.

## Commonly confused

- **[Added] NOT IN with NULLs:** if the subquery returns a NULL, `NOT IN` never evaluates to true, so no rows are returned. NOT EXISTS does not have this problem.

## Prerequisites

- [SELECT Queries](./select-queries.md)
