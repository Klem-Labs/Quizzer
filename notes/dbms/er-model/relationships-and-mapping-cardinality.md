---
title: Relationships and Mapping Cardinality
subject: dbms
topic: er-model
source: dbms notes.pdf
source_pages: [4, 5, 6, 7]
printed_pages: ["4.5", "4.6", "4.7", "4.8"]
status: in_review
---

# Relationships and Mapping Cardinality

A **relationship** is an association among several entities. Relationship sets that involve two entity sets are **binary**. Generally, most relationships in databases are binary, but relationship sets may involve more than two entity sets.

**Example:** An employee of a bank may have responsibilities at multiple branches, with different jobs at different branches. Then there is a ternary relationship between employee, job and branch.

## Degree of a relationship

| Degree | Entity types involved |
| --- | --- |
| Unary | One |
| Binary | Two |
| Ternary | Three |
| Quaternary | Four |
| N-ary | N |

> **[Corrected]** The source's classification diagram treats "number of entity types" and "degree" as different things and places cardinality and optionality under degree. Degree is the number of participating entity types. Cardinality (1:1, 1:N, N:1, M:N) and optionality (optional, mandatory) are separate constraints.

### Unary

The relationship is between entities of a single entity type. Among all employees, including managers, employees are managed by a manager.

![Employee connected to the relationship Managed-by](./assets/unary-relationship.svg)

> **[Added]** A unary (recursive) relationship is normally drawn with two lines to the same entity type, one for each role, here manager and subordinate.

### Binary

The relationship is between entities of two types. Customers purchase products.

![Customer and Product connected through the relationship Purchased](./assets/binary-relationship.svg)

### Quaternary

The relationship is among entities of four different types.

![Lecturer, Student, Course and Department connected through the relationship Register](./assets/quaternary-relationship.svg)

### N-ary

N entity types participate in the relationship.

![Entity types E1 to EN connected to a single relationship](./assets/n-ary-relationship.svg)

## Mapping cardinality

For a binary relationship set between A and B, the mapping cardinality must be one of the following.

### One-to-one

An entity in A is associated with at most one entity in B, and an entity in B is associated with at most one entity in A.

![Each of a1 to a4 is linked to exactly one of b1 to b4](./assets/one-to-one.svg)

**Examples:** Each owner is allowed only one dog and each dog must belong to one owner. One state has one governor. One student has one ID.

One-to-one relationships can often be combined into one table.

### One-to-many

An entity in A is associated with any number of entities in B. An entity in B is associated with at most one entity in A.

![a1 is linked to b1 and b2, a2 to b3 and b4, and a3 to b5](./assets/one-to-many.svg)

**Examples:** One yard contains many bird feeders. One patient has many prescriptions. One customer can have multiple accounts:

![Customer Arun is linked to accounts A-101 and A-102](./assets/customer-accounts.svg)

In this example, a many-to-one relationship from customers to accounts is not possible, because Arun has two accounts.

### Many-to-one

An entity in A is associated with at most one entity in B. An entity in B can be associated with any number of entities in A.

![a1 and a2 are linked to b1, a3 to b2, and a4 and a5 to b3](./assets/many-to-one.svg)

### Many-to-many

An entity in A is associated with any number of entities in B, and an entity in B with any number of entities in A.

![a1 and a2 are each linked to b1, a1 also to b2, a3 and a4 are each linked to b3, and a3 also to b4](./assets/many-to-many.svg)

**Examples:** Many students are taught by many teachers. Many customers buy many products. Many books are written by many authors.

## Cardinality in ER diagrams

An arrow from the relationship points to the "one" side. A plain line marks the "many" side.

**One-to-many**, each loan is associated with one customer via borrower:

![Arrow from Borrower to Customer, plain line from Borrower to Loan](./assets/arrow-to-customer.svg)

> **[Corrected]** The source prints this figure under one-to-one. With an arrow only to Customer, a customer may have several loans, so it is one-to-many. A one-to-one relationship has arrows on both sides.

**Many-to-one**, a customer is associated with at most one loan via borrower:

![Plain line from Borrower to Customer, arrow from Borrower to Loan](./assets/arrow-to-loan.svg)

**Many-to-many**, a customer is associated with several loans and a loan with several customers:

![Plain lines from Borrower to both Customer and Loan](./assets/no-arrows.svg)

## Key facts

- Degree counts entity types. Cardinality counts how many entities can be associated.
- The arrow points to the side that has at most one entity.

## Commonly confused

- **One-to-many and many-to-one:** the same relationship read from opposite sides. Always state the direction.
- **Books and authors:** the source lists this under both one-to-many and many-to-many. **[Added]** It is many-to-many, since an author can also write many books.

## Prerequisites

- [Entities and Attributes](./entities-and-attributes.md)
