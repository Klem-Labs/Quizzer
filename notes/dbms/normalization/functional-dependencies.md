---
title: Functional Dependencies
subject: dbms
topic: normalization
source: dbms notes.pdf
source_pages: [49, 51, 52]
printed_pages: ["4.50", "4.52", "4.53"]
status: in_review
---

# Functional Dependencies

## Definition

A **functional dependency (FD)** is a relationship between fields in which the value in field A determines the value in field B, so that there can be only one value in field B for each value of A. B is then functionally dependent on A, written A → B.

The **determinant** is the attribute, or group of attributes, on the left-hand side of the arrow.

| Airport | City |
| --- | --- |
| National | Washington, DC |
| JFK | New York |
| LaGuardia | New York |
| Logan | Boston |
| Dulles | Washington, DC |

Each airport name is unique and each airport is in only one city, so Airport → City. The reverse does not hold: a city can have more than one airport, so City does not determine Airport.

> **[Added]** An FD is a rule about all valid states of a relation. Sample data can disprove an FD but cannot prove it.

> **[Added]** An FD X → Y is **trivial** if Y ⊆ X.

## Inference rules

X, Y, Z and W are subsets of the attributes of a relation schema R. X →→ Y denotes a [multivalued dependency (MVD)](./fourth-and-fifth-normal-forms.md#multivalued-dependency).

| Rule | Statement |
| --- | --- |
| IR1, reflexive | If X ⊇ Y, then X → Y |
| IR2, augmentation | If X → Y, then XZ → YZ |
| IR3, transitive | If X → Y and Y → Z, then X → Z |
| IR4, complementation for MVDs | If X →→ Y, then X →→ (R − (X ∪ Y)) |
| IR5, augmentation for MVDs | If X →→ Y and W ⊇ Z, then WX →→ YZ |
| IR6, transitive for MVDs | If X →→ Y and Y →→ Z, then X →→ (Z − Y) |
| **[Added]** IR7, replication | If X → Y, then X →→ Y |
| **[Added]** IR8, coalescence | If X →→ Y, and some W is disjoint from Y with W → Z and Y ⊇ Z, then X → Z |

> **[Corrected]** The source misprints IR5 as "if X →→ Y and W → Z then WX ⊇ YZ". It also calls IR1 to IR6 a complete set for functional and multivalued dependencies. The complete set needs IR7 and IR8 as well.

**[Added]** IR1 to IR3 are **Armstrong's axioms**. They are sound and complete for functional dependencies alone. These useful rules follow from them:

- **Union:** if X → Y and X → Z, then X → YZ.
- **Decomposition:** if X → YZ, then X → Y and X → Z.
- **Pseudotransitivity:** if X → Y and WY → Z, then WX → Z.

## Closure and finding keys

For a relation R, X is a key if X determines all the attributes of R, that is, X → R. **[Added]** To be a candidate key, X must also be minimal. Otherwise it is only a super key.

The **closure** X⁺ is the set of all attributes determined by X. **[Added]** To compute it, start with X, and keep adding the right-hand side of every FD whose left-hand side is already in the set, until nothing changes.

**Example:** R(A, B, C, D, E) with AC → D, B → E and DA → B.

| Step | AC⁺ |
| --- | --- |
| Self determination | {A, C} |
| AC → D | {A, C, D} |
| DA → B | {A, C, D, B} |
| B → E | {A, C, D, B, E} |

AC⁺ contains all the attributes, so AC is a key of R.

An attribute that does not appear on the right-hand side of any FD must be part of every candidate key. Here neither A nor C appears on a right-hand side, so **[Added]** AC is the only candidate key.

> **[Corrected]** The source says that such an attribute appears in "any one" of the candidate keys. It is in all of them, since nothing else determines it.

## Key facts

- A → B means that each value of A is associated with exactly one value of B.
- X is a super key if X⁺ contains every attribute.
- Attributes that never appear on a right-hand side are in every candidate key.

## Commonly confused

- **A → B and B → A:** one does not imply the other.
- **[Added] AB → C and A → C:** from AB → C we cannot conclude A → C or B → C. Only the right-hand side can be split.

## Prerequisites

- [Keys](../relational-model/keys.md)
