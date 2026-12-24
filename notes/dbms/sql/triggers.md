---
title: Triggers
subject: dbms
topic: sql
source: dbms notes.pdf
source_pages: [13]
printed_pages: ["4.14"]
status: in_review
---

# Triggers

**Triggers** are precompiled procedures that are stored along with the database and invoked automatically whenever some specified event occurs. A database that has associated triggers is sometimes called an **active database**.

## Parts of a trigger

1. The **event** is an operation on the database, such as an INSERT on a table.
2. The **condition** is a Boolean expression that has to evaluate to TRUE for the action to be executed.
3. The **action** is the triggered procedure.

The event and condition together are sometimes called the **triggering event**. The combination of all three is usually called a trigger.

Possible events include INSERT, DELETE, UPDATE, reaching the end of a transaction (COMMIT), reaching a specified time of day, exceeding a specified elapsed time and violating a specified constraint. **[Added]** Most systems support triggers mainly on INSERT, UPDATE and DELETE.

## Example

Suppose we have this view:

```sql
CREATE VIEW hyderabad_supplier AS
SELECT supplier_number, supplier_name, status
FROM   suppliers
WHERE  city = 'Hyderabad';
```

If a user inserts a row into this view, SQL inserts a row into the base table SUPPLIERS, with the default value for the CITY column. If that default is not Hyderabad, the new row does not appear in the view. A trigger solves this:

```sql
CREATE TRIGGER hyderabad_supplier_insert
INSTEAD OF INSERT ON hyderabad_supplier
REFERENCING NEW ROW AS r
FOR EACH ROW
INSERT INTO suppliers (supplier_number, supplier_name, status, city)
VALUES (r.supplier_number, r.supplier_name, r.status, 'Hyderabad');
```

Inserting a row into the view now inserts a row into the base table with the CITY value Hyderabad instead of the default.

## Timing and level

**[Added]**

| Kind | Runs |
| --- | --- |
| BEFORE | Before the event, for example to check or change new values |
| AFTER | After the event, for example to write an audit log |
| INSTEAD OF | In place of the event, mostly on views |
| Row level (`FOR EACH ROW`) | Once for each affected row |
| Statement level | Once for each statement |

## Key facts

- A trigger is made of an event, a condition and an action.
- Triggers run automatically and are not called by the user.

## Commonly confused

- **[Added] Trigger and stored procedure:** a stored procedure is called explicitly. A trigger is fired by an event.
- **[Added] Trigger and CHECK constraint:** a CHECK looks at the values of one row. A trigger can read and change other tables.

## Prerequisites

- [Views](./views.md)
