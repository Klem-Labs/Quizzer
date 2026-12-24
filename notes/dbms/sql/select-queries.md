---
title: SELECT Queries
subject: dbms
topic: sql
source: dbms notes.pdf
source_pages: [27, 28, 29, 30]
printed_pages: ["4.28", "4.29", "4.30", "4.31"]
status: in_review
---

# SELECT Queries

The SELECT statement queries or retrieves data from a table. It may retrieve specified columns or all of them.

```sql
SELECT column_names FROM table_name;
```

> **[Added]** The SQL in this topic uses underscores in names such as `loan_no`. The source uses hyphens and dots, which SQL would read as minus signs and qualifiers.

**Persons**

| Lastname | Firstname | Address | City | Year |
| --- | --- | --- | --- | --- |
| Hansen | Ola | SPRoad, 16 | Hyd | 1956 |
| Svendson | Tiva | GPRoad, 18 | Sec | 1977 |
| Smith | Ole | RPRoad, 19 | Hyd | 1986 |
| Petterson | Kari | SPRoad, 17 | Sec | 1985 |

- `SELECT lastname, firstname FROM persons;` returns two columns.
- `SELECT * FROM persons;` returns the entire table.

## DISTINCT

It eliminates duplicate values from the result.

| Company | Order_No |
| --- | --- |
| IBM | 3412 |
| DELL | 5614 |
| WIPRO | 4412 |
| DELL | 4413 |

- `SELECT company FROM orders;` returns IBM, DELL, WIPRO, DELL.
- `SELECT DISTINCT company FROM orders;` returns IBM, DELL, WIPRO.

## WHERE

The WHERE clause filters the rows and gives only those that satisfy the condition. It can be used with SELECT, DELETE and UPDATE.

```sql
SELECT * FROM persons WHERE city = 'Hyd';   -- Hansen and Smith
```

| Operator | Meaning |
| --- | --- |
| = | Equal |
| <> or != | Not equal |
| >, <, >=, <= | Comparison |
| BETWEEN | Between an inclusive range |
| LIKE | Search for a pattern |

Comparison results can be combined using the logical operators AND, OR and NOT, for example `x > 0 AND x < 8`.

**Example:** Find the loan numbers of loans with amounts between 90,000 and 1,00,000.

```sql
SELECT loan_no FROM loan
WHERE amount BETWEEN 90000 AND 100000;
```

## LIKE

LIKE lists the rows whose column values match a pattern.

- `%` matches any sequence of characters, **[Added]** including an empty one.
- `_` matches exactly one character.

| Condition | Matches | Result on Persons |
| --- | --- | --- |
| `firstname LIKE 'O%'` | Starts with O | Ola, Ole |
| `firstname LIKE '%a'` | Ends with a | Ola, Tiva |
| `firstname LIKE '%la%'` | Contains la | Ola |

More patterns:

- `'%idge%'` matches Rockridge, Ridgeway and Perryridge.
- `'___'` (three underscores) matches a string of exactly three characters.
- `'___%'` matches a string of at least three characters.

> **[Corrected]** The source prints five underscores in the last two patterns. The number of underscores must equal the number of characters.

## Renaming with AS

SQL allows renaming relations and attributes using the AS clause.

```sql
SELECT customer_name, borrower.loan_no AS loan_id, amount
FROM   borrower, loan
WHERE  borrower.loan_no = loan.loan_no;
```

## Queries on more than one table

Listing two tables in FROM gives their Cartesian product:

```sql
SELECT * FROM borrower, loan;
```

A condition in WHERE keeps only the related rows. Find the name, loan number and loan amount of all customers having a loan at the Perryridge branch:

```sql
SELECT customer_name, borrower.loan_no, amount
FROM   borrower, loan
WHERE  borrower.loan_no = loan.loan_no
  AND  branch_name = 'Perryridge';
```

Find all loan numbers for loans made at the Perryridge branch with an amount greater than 1200:

```sql
SELECT loan_no FROM loan
WHERE  branch_name = 'Perryridge' AND amount > 1200;
```

## ORDER BY

ORDER BY lists the tuples in sorted order. `ASC` (ascending) is the default and `DESC` gives descending order.

**Example:** List in alphabetic order the names of all customers having a loan at the Perryridge branch.

```sql
SELECT DISTINCT customer_name
FROM   borrower, loan
WHERE  borrower.loan_no = loan.loan_no
  AND  branch_name = 'Perryridge'
ORDER BY customer_name;
```

> **[Corrected]** The source queries only `borrower`, but the branch name is stored in `loan`, so the join is needed.

## Key facts

- SQL keeps duplicates unless DISTINCT is used.
- BETWEEN includes both ends of the range.
- `%` matches any number of characters, `_` exactly one.

## Commonly confused

- **[Added] `= NULL` and `IS NULL`:** a comparison with NULL is never true. Use `IS NULL` to find null values.

## Prerequisites

- [SQL Basics](./sql-basics.md)
