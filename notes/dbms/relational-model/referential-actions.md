---
title: Referential Actions
subject: dbms
topic: relational-model
source: dbms notes.pdf
source_pages: [12, 13]
printed_pages: ["4.13", "4.14"]
status: in_review
---

# Referential Actions

Referential integrity is violated if the value of any foreign key refers to a tuple that does not exist in the referenced relation. When this would happen, an alternate action can be performed:

1. `ON DELETE CASCADE`
2. `ON UPDATE CASCADE`
3. `ON DELETE SET NULL`
4. `ON DELETE SET DEFAULT`

> **[Added]** `NO ACTION` and `RESTRICT` reject the change. `NO ACTION` is the default. SET NULL and SET DEFAULT are also available for ON UPDATE.

## Worked example

The supplier database has the tables SUPPLIERS, PARTS, PROJECT and SHIPMENTS. SHIPMENTS references the other three.

**SUPPLIERS**

| Supplier Number | Supplier Name | Status | City |
| --- | --- | --- | --- |
| SN1 | Suma | 30 | Hyderabad |
| SN2 | Hari | 20 | Chennai |
| SN3 | Anu | 10 | Hyderabad |
| SN4 | Mahesh | 20 | Bombay |
| SN5 | Kamal | 30 | Delhi |

**SHIPMENTS** (first four rows)

| Supplier Number | Part Number | Project Number | Quantity |
| --- | --- | --- | --- |
| SN1 | PN1 | PJ1 | 300 |
| SN1 | PN1 | PJ4 | 400 |
| SN2 | PN3 | PJ1 | 350 |
| SN2 | PN3 | PJ2 | 450 |

Consider the statement:

```sql
DELETE FROM suppliers
WHERE supplier_number = 'SN1';
```

It deletes the tuple for supplier SN1, but SHIPMENTS still has tuples that refer to SN1. If the application does not delete those shipments, this is a violation and an exception is raised.

An alternative is for the system to perform a **compensating action** that guarantees that the overall result still satisfies the constraint. Here, the system would delete the shipments for supplier SN1 automatically. We achieve this by extending the foreign key:

```sql
FOREIGN KEY (supplier_number) REFERENCES suppliers
  ON DELETE CASCADE
```

`ON DELETE` defines a delete rule for this foreign key, and `CASCADE` is the referential action for that rule. A DELETE on SUPPLIERS will now cascade to delete the matching tuples, if any, in SHIPMENTS. In the rows above, both SN1 shipments are deleted.

The same procedure applies to all the referential actions:

| Action | Effect on matching rows of the referencing table |
| --- | --- |
| CASCADE | Deleted, or updated to the new key value |
| SET NULL | **[Added]** Foreign key set to NULL |
| SET DEFAULT | **[Added]** Foreign key set to its default value |

> **[Added]** SET NULL would not work for `supplier_number` in SHIPMENTS, because the column is part of the primary key and cannot be null.

## Key facts

- Referential actions are declared on the foreign key, in the referencing table.
- CASCADE on delete removes the referencing rows.

## Commonly confused

- **Direction of the cascade:** deleting a supplier deletes its shipments. Deleting a shipment never deletes the supplier.

## Prerequisites

- [Integrity Constraints](./integrity-constraints.md)
