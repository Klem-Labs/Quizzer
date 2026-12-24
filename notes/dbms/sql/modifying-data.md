---
title: Inserting, Updating and Deleting Data
subject: dbms
topic: sql
source: dbms notes.pdf
source_pages: [11, 12, 29]
printed_pages: ["4.12", "4.13", "4.30"]
status: in_review
---

# Inserting, Updating and Deleting Data

## INSERT INTO

It inserts new rows into a table. If you give values for all the columns, you need not specify the column names, but the values must be in the same order as the columns. The data type of each value must match its column. Character values are enclosed in single quotes.

```sql
INSERT INTO table_name (column1, column2) VALUES (value1, value2);
```

**Example 1:** All columns.

```sql
INSERT INTO persons VALUES ('Hetland', 'Camilla', 'HPRoad 20', 'Hyd');
```

**Example 2:** Specified columns only.

```sql
INSERT INTO persons (lastname, address) VALUES ('Rasmussen', 'street 67');
```

| Lastname | Firstname | Address | City |
| --- | --- | --- | --- |
| Hansen | Ola | SP Road 16 | Hyd |
| Svendson | Tiva | GP Road 18 | Secbad |
| Smith | Ole | RP Road 19 | Hyd |
| Petterson | Kari | SP Road 17 | Secbad |
| Hetland | Camilla | HPRoad 20 | Hyd |
| Rasmussen | | street 67 | |

**[Added]** The columns that were not given are set to their default value, or to NULL if there is none.

## UPDATE

It modifies the data in a table.

```sql
UPDATE table_name SET column_name = new_value WHERE column_name = some_value;
```

**Example 1:** Add the first name Nine to the person whose last name is Rasmussen.

```sql
UPDATE persons SET firstname = 'Nine' WHERE lastname = 'Rasmussen';
```

**Example 2:** Change the address and city of the same person.

```sql
UPDATE persons SET address = 'street 12', city = 'Hyd'
WHERE lastname = 'Rasmussen';
```

## DELETE

It deletes rows from a table. The WHERE clause is optional. Without it, all the rows are deleted.

```sql
DELETE FROM table_name WHERE column_name = some_value;
```

> **[Corrected]** The source writes `DELETE * FROM table_name`. Standard SQL has no `*` in DELETE, since whole rows are always deleted.

**Example:** Remove the rows whose previous balance is 3000.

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
DELETE FROM sales WHERE previous_balance = 3000;
```

Orders 21 and 23 are removed. Orders 22, 24, 25 and 26 remain.

## Key facts

- UPDATE and DELETE without WHERE affect every row.
- INSERT without column names needs a value for every column, in order.

## Commonly confused

- **DELETE, TRUNCATE and DROP:** see [Altering and Dropping Tables](./altering-and-dropping-tables.md#delete-truncate-and-drop).

## Prerequisites

- [SELECT Queries](./select-queries.md)
