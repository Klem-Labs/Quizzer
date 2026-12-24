---
title: ER Diagrams and Weak Entity Sets
subject: dbms
topic: er-model
source: dbms notes.pdf
source_pages: [6, 7]
printed_pages: ["4.7", "4.8"]
status: in_review
---

# ER Diagrams and Weak Entity Sets

## Notation

| Symbol | Represents |
| --- | --- |
| Rectangle | Entity set |
| Diamond | Relationship set |
| Line | Link between attributes and entity sets, or entity sets and relationship sets |
| Ellipse | Attribute |
| Double ellipse | Multivalued attribute |
| Dashed ellipse | Derived attribute |
| Ellipse with the name underlined | Primary key attribute |
| Ellipse with further ellipses attached | Composite attribute |
| Double rectangle | Weak entity set |
| Double diamond | Relationship set of a weak entity set (identifying relationship) |

## Examples

Customer and Loan connected by the relationship Borrower:

![Customer with attributes Cust-id, C-name, Cust-street and Cust-city, linked by Borrower to Loan with attributes L No and Amount](./assets/er-diagram-borrower.svg)

An entity set with a derived attribute (Age) and a composite attribute (Name):

![Customer with attributes Cust-id, Phone-no, DOB, derived Age, and composite Name made of first, middle and last name](./assets/er-diagram-customer-attributes.svg)

A ternary relationship:

![Employee, Job and Branch connected by the ternary relationship Works-on](./assets/ternary-relationship.svg)

## Weak entity set

An entity set that does not have a primary key is called a **weak entity set**. It is represented by a double rectangle.

![Loan connected to Payment through the double diamond Loan payment; Payment has attributes P-no, P-date and Amount](./assets/weak-entity-set.svg)

> **[Corrected]** Payment is the weak entity set here, so it should be a double rectangle. The source draws a single one.
>
> **[Corrected]** The source says to underline "the primary key of a weak entity" with a dashed line. A weak entity set has no primary key. The dashed underline marks its **partial key** (discriminator), here P-no.

> **[Added]** A weak entity set depends on an identifying (owner) entity set and participates totally in the identifying relationship. Its entities are identified by the owner's primary key plus the partial key, here (L-no, P-no).

## Key facts

- Rectangle, diamond and ellipse stand for entity set, relationship set and attribute.
- Double ellipse is multivalued, dashed ellipse is derived.
- A weak entity set has no primary key of its own.

## Commonly confused

- **Partial key and primary key:** payment number 1 exists for many loans, so P-no alone does not identify a payment.

## Prerequisites

- [Entities and Attributes](./entities-and-attributes.md)
- [Cardinality Ratio and Participation Constraints](./participation-constraints.md)
