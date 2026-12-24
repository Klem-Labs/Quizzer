---
title: Cardinality Ratio and Participation Constraints
subject: dbms
topic: er-model
source: dbms notes.pdf
source_pages: [6, 7]
printed_pages: ["4.7", "4.8"]
status: in_review
---

# Cardinality Ratio and Participation Constraints

## Cardinality ratio

The **cardinality ratio** for a binary relationship specifies the maximum number of relationship instances that an entity can participate in.

## Participation constraint

The **participation constraint** specifies whether the existence of an entity depends on its being related to another entity via the relationship type. It specifies the minimum number of relationship instances that each entity can participate in, and is sometimes called the **minimum cardinality constraint**.

There are two types:

1. **Total participation:** every entity in the set must take part in the relationship. It is also called **existence dependency**.
2. **Partial participation:** only some entities need to take part.

**Example (total):** If a company policy states that every employee must work for a department, then an employee entity can exist only if it works for at least one department.

![Employees e1 to e4 are each linked through r1 to r4 to departments d1 and d2](./assets/total-participation.svg)

Every entity in the EMPLOYEE set must be related to a DEPARTMENT entity via WORKS-FOR.

**Example (partial):** We do not expect every employee to manage a department, so the participation of EMPLOYEE in the relationship type MANAGES is partial.

## Structural constraints

Cardinality ratio and participation constraints taken together are the **structural constraints** of a relationship type.

In ER diagrams, total participation is displayed as a double line connecting the participating entity type to the relationship. Partial participation is represented by a single line.

![Three notations: a double line for total participation, 1 and N for a cardinality ratio, and a (min, max) pair on the line between relationship and entity](./assets/structural-constraints.svg)

> **[Added]** In the (min, max) notation, each entity of E takes part in at least min and at most max instances of R. min = 0 means partial participation and min ≥ 1 means total participation.

## Key facts

- Cardinality ratio is a maximum. Participation is a minimum.
- Double line means total participation, single line means partial.

## Commonly confused

- **[Added] Position of the numbers:** in the 1:N notation, the N next to an entity type says how many of its entities can relate to one entity on the other side. In the (min, max) notation, the pair next to an entity type counts that type's own participation.

## Prerequisites

- [Relationships and Mapping Cardinality](./relationships-and-mapping-cardinality.md)
