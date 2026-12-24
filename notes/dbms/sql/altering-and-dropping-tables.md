---
title: Altering and Dropping Tables
subject: dbms
topic: sql
source: dbms notes.pdf
source_pages: [31, 32]
printed_pages: ["4.32", "4.33"]
status: in_review
---

# Altering and Dropping Tables

## ALTER

The ALTER command changes the structure of a table. It can add a column, rename a column, drop a column, or change the data type or size of a column.

> **[Added]** The exact syntax differs between systems. The examples use MySQL 8.

**Add columns** to student (sid, sname, grade):

```sql
ALTER TABLE student ADD (address CHAR(20));

ALTER TABLE student ADD (
  parent_name   VARCHAR(60),
  course_name   VARCHAR(20),
  date_of_birth DATE
);
```

**Change the data type** of a column:

```sql
ALTER TABLE student MODIFY address VARCHAR(30);
```

**Rename** a column:

```sql
ALTER TABLE student RENAME COLUMN address TO location;
```

> **[Corrected]** The source leaves out the keyword COLUMN in this command.

**Drop** a column:

```sql
ALTER TABLE student DROP COLUMN grade;
```

## TRUNCATE

It removes all tuples from a table. It does not destroy the table's structure.

```sql
TRUNCATE TABLE table_name;
```

## DROP

It removes a table completely from the database, including its structure.

```sql
DROP TABLE table_name;
```

## RENAME

It renames a table.

```sql
RENAME TABLE employee TO new_employee;
```

## DELETE, TRUNCATE and DROP

| | DELETE | TRUNCATE | DROP |
| --- | --- | --- | --- |
| Removes | Rows chosen by WHERE, or all rows | All rows | Rows and structure |
| Table structure kept | Yes | Yes | No |
| **[Added]** Class | DML | DDL | DDL |
| **[Added]** WHERE allowed | Yes | No | No |
| **[Added]** Fires row-level delete triggers | Yes | No | No |

> **[Added]** Whether TRUNCATE can be rolled back depends on the system. It can in PostgreSQL and SQL Server, but not in MySQL or Oracle.

## Key facts

- ALTER changes structure, not row values.
- TRUNCATE empties a table, DROP removes it.

## Commonly confused

- **`DELETE FROM t` and `TRUNCATE TABLE t`:** both leave an empty table, **[Added]** but DELETE removes and logs rows one by one, so it is usually slower.

## Prerequisites

- [SQL Basics](./sql-basics.md)
