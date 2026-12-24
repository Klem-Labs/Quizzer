---
title: Integrity Constraints
subject: dbms
topic: relational-model
source: dbms notes.pdf
source_pages: [9, 10, 11, 13]
printed_pages: ["4.10", "4.11", "4.12", "4.14"]
status: in_review
---

# Integrity Constraints

There are many restrictions, or constraints, on the actual values in a database state. They fall into three main categories:

1. **Inherent model-based constraints** are inherent in the data model. For example, a relation cannot have duplicate tuples.
2. **Schema-based constraints** can be directly expressed in the schemas of the data model, by specifying them in the DDL (data definition language).
3. **Application-based constraints** cannot be directly expressed in the schemas, and must be expressed and enforced by the application programs.

Another important category is **data dependencies**, which include functional and multivalued dependencies. They are used mainly for testing the "goodness" of a relational database design, in the process called [normalization](../normalization/normalization-and-anomalies.md).

> **[Added]** The SQL in this note uses underscores in names such as `supplier_number`. The source uses hyphens, which SQL would read as minus signs.

## Domain constraint

Within each tuple, the value of each attribute $X$ must be an atomic value from the domain $\text{dom}(X)$. The data types associated with domains include integers (short, long), real numbers (float, double precision), characters, booleans, fixed-length and variable-length strings, date, time, timestamp and money.

## Key constraint

No two tuples can have the same value for a key. See [Keys](./keys.md).

## Entity integrity

No primary key value can be null. If we had NULL values in the primary key column, we could not identify some tuples in the relation.

Key and entity integrity constraints are specified on individual relations.

## Referential integrity

The **referential integrity** constraint is specified between two relations and maintains consistency among their tuples. A tuple in one relation that refers to another relation must refer to an existing tuple in that relation.

A set of attributes $FK$ in relation schema $R_1$ is a **foreign key** that references relation $R_2$ if:

- The attributes in $FK$ have the same domains as the primary key attributes $PK$ of $R_2$.
- A value of $FK$ in a tuple $t_1$ of $R_1$ either occurs as a value of $PK$ for some tuple $t_2$ in $R_2$, so that $t_1[FK] = t_2[PK]$, or is null.

$R_1$ is the **referencing relation** and $R_2$ is the **referenced relation**. A foreign key can refer to its own relation.

**Referential integrity rule:** the database must not contain any unmatched foreign key values. If B references A, then A must exist.

Referential integrity can be displayed by drawing a directed arc from each foreign key to the relation it references:

![Arrows from EMPLOYEE.DNO to DEPARTMENT, and from DEPENDENT.EID and WORKS.EID to EMPLOYEE](./assets/foreign-keys.svg)

| Foreign key | References |
| --- | --- |
| EMPLOYEE.DNO | DEPARTMENT.DNO |
| DEPENDENT.EID | EMPLOYEE.EID |
| WORKS.EID | EMPLOYEE.EID |

> **[Added]** The arrowheads touch FNAME and DNAME, but the references are to the primary keys EID and DNO.

What happens when a referenced tuple is deleted or updated is covered in [Referential Actions](./referential-actions.md).

## NOT NULL constraint

It restricts a column from having a NULL value. It can be applied to any column, but cannot be defined at table level.

```sql
CREATE TABLE student (
  rno  INT,
  name VARCHAR(70) NOT NULL,
  age  INT
);

INSERT INTO student VALUES (11, NULL, 20);  -- rejected: NOT NULL violation
```

## UNIQUE constraint

The column on which it is enforced should not have any duplicate values. It can be applied at column level or table level. The primary key column does not need it, since the key constraint already rejects duplicates.

```sql
CREATE TABLE student (
  rno   INT,
  name  VARCHAR(60) UNIQUE,
  grade CHAR(1)
);
```

| R no. | Name | Grade |
| --- | --- | --- |
| 11 | Sita | B |
| 12 | Anu | A |
| 13 | Bala | A |

`INSERT INTO student VALUES (14, 'Anu', 'B')` violates the constraint, because the table already contains the name Anu.

> **[Corrected]** The source's CREATE TABLE statement leaves out the word UNIQUE.

## CHECK constraint

It restricts the values of a column, for example to a range. The condition is checked before the value is stored, and a value that fails it is rejected.

```sql
CREATE TABLE student (
  rno  INT CHECK (rno > 0),
  name VARCHAR(60),
  dept VARCHAR(4)
);

INSERT INTO student VALUES (-4, 'Bhanu', 'CS');  -- rejected: CHECK violation
```

A check of the form `CHECK (column IS NOT NULL)` can be replaced by a simple NOT NULL in the definition of the column.

## Base table constraints together

SQL base table constraints are specified in either CREATE TABLE or ALTER TABLE. Each one is a candidate key constraint (`PRIMARY KEY` or `UNIQUE`), a foreign key constraint or a CHECK constraint.

```sql
CREATE TABLE shipments (
  supplier_number VARCHAR(5) NOT NULL,
  part_number     VARCHAR(5) NOT NULL,
  quantity        INT        NOT NULL,
  PRIMARY KEY (supplier_number, part_number),
  FOREIGN KEY (supplier_number) REFERENCES suppliers
    ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (part_number) REFERENCES parts
    ON DELETE CASCADE ON UPDATE CASCADE,
  CHECK (quantity >= 0 AND quantity <= 1000)
);
```

> **[Corrected]** The source writes the lower bound as "≤ 0", which together with "≤ 1000" would allow only quantities of zero or less.

## Key facts

- Entity integrity: a primary key is never null.
- Referential integrity: a foreign key value matches an existing primary key value or is null.
- NOT NULL can be declared only at column level.

## Commonly confused

- **Entity and referential integrity:** the first concerns one relation, the second concerns two (or one relation that references itself).
- **UNIQUE and PRIMARY KEY:** **[Added]** a table has one primary key but may have many UNIQUE constraints, and UNIQUE columns may hold NULL.

## Prerequisites

- [Keys](./keys.md)
