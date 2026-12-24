---
title: SQL Basics
subject: dbms
topic: sql
source: dbms notes.pdf
source_pages: [26]
printed_pages: ["4.27"]
status: in_review
---

# SQL Basics

A **query** is a user request to retrieve data or information with a certain condition. **SQL (Structured Query Language)** is a query language that allows the user to specify the conditions instead of algorithms.

The program goes through the records in the database and selects those that satisfy the condition. The result of the query is a table.

## Features of SQL

1. It covers creating and deleting databases, and fetching and modifying rows.
2. It is used for storing, manipulating and retrieving data in a relational database.
3. It allows users to describe the data.
4. It allows users to create and drop databases and tables.
5. It allows users to create views and functions in a database.
6. It allows users to set permissions on tables and views.

The source also lists general strengths: strong data protection, robust transactional support, high performance, high availability, security and flexibility, easy management and user friendliness.

## Classes of commands

| Class | Commands |
| --- | --- |
| Data definition language (DDL) | CREATE, ALTER, DROP, RENAME, **[Added]** TRUNCATE |
| Data manipulation language (DML) | INSERT, UPDATE, DELETE |
| Data query language (DQL) | SELECT |
| **[Added]** Data control language (DCL) | GRANT, REVOKE |
| **[Added]** Transaction control language (TCL) | COMMIT, ROLLBACK, SAVEPOINT |

> **[Added]** The source classifies SELECT under DQL in one list and under DML in another. Both conventions are in use.

| Command | Purpose |
| --- | --- |
| SELECT | Extracts data from a table |
| UPDATE | Updates data in a table |
| DELETE | Deletes data from a table |
| INSERT INTO | Inserts new data into a table |
| CREATE TABLE | Creates a new table |
| ALTER TABLE | Alters a table |
| DROP TABLE | Deletes a table |
| CREATE INDEX | Creates an index (search key) |
| DROP INDEX | Deletes an index |
| RENAME | Changes the name of a table |

## General structure

```sql
SELECT column_names
FROM   table_names
WHERE  condition;
```

> **[Added]** The clauses of a full query are logically evaluated in this order: FROM, WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY.

## Key facts

- SQL is declarative: it states what to retrieve, not how.
- DDL changes structure. DML changes data.

## Commonly confused

- **ALTER and UPDATE:** ALTER changes the structure of a table (DDL). UPDATE changes the values in its rows (DML).

## Prerequisites

- [Relations and Schemas](../relational-model/relations-and-schemas.md)
