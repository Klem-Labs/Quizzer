---
title: Views
subject: dbms
topic: sql
source: dbms notes.pdf
source_pages: [11]
printed_pages: ["4.12"]
status: in_review
---

# Views

A **view** is a derived or virtual table, because its data is taken from already existing tables. It can also be defined as a logical subset of data from one or more tables.

```sql
CREATE VIEW view_name AS
SELECT column_names
FROM   table_name
WHERE  condition;
```

## Example

**Sales**

| Order_Id | Order_Name | Previous_Balance | Customer |
| --- | --- | --- | --- |
| 21 | Order 3 | 3000 | Ana |
| 22 | Order 4 | 1000 | Adam |
| 23 | Order 5 | 3000 | Brat |
| 24 | Order 6 | 2000 | John |
| 25 | Order 7 | 2000 | Ana |
| 26 | Order 8 | 4000 | Ana |

```sql
CREATE VIEW sales_view AS
SELECT * FROM sales WHERE customer = 'Ana';

SELECT * FROM sales_view;
```

**[Added]** The second statement returns orders 21, 25 and 26.

> **[Corrected]** The source says that the fetched data is stored in the view. An ordinary view stores only its query, which runs against the base tables each time the view is used. Only a **materialized view** stores the result.

## Updating through a view

**[Added]** A view is generally updatable when each of its rows corresponds to exactly one row of one base table. Views with joins, GROUP BY, DISTINCT or aggregate functions are generally not updatable directly. An INSTEAD OF trigger can handle such changes. See [Triggers](./triggers.md).

## Key facts

- A view is a stored query, not stored data.
- **[Added]** Views can restrict which rows and columns a user sees. They implement the external level of the three-schema architecture.

## Commonly confused

- **[Added] View and materialized view:** a view always shows current data. A materialized view must be refreshed.

## Prerequisites

- [SELECT Queries](./select-queries.md)
- [Three-schema Architecture](../database-fundamentals/three-schema-architecture.md)
