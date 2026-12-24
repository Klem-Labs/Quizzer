---
title: Fourth and Fifth Normal Forms
subject: dbms
topic: normalization
source: dbms notes.pdf
source_pages: [55, 56, 57]
printed_pages: ["4.56", "4.57", "4.58"]
status: in_review
---

# Fourth and Fifth Normal Forms

## Fourth normal form (4NF)

A table is in **4NF** if it is in BCNF and there are no multivalued dependencies.

> **[Added]** Precisely: for every non-trivial MVD X →→ Y, X is a super key. An MVD is trivial if Y ⊆ X or X ∪ Y contains all the attributes.

### Multivalued dependency

A **multivalued dependency** occurs when, for each value in field A, there is a set of values for field B and a set of values for field C, but fields B and C are not related. **[Added]** It is written A →→ B, and A →→ C then also holds.

### Example: movies

| *Movie | *Star | *Producer |
| --- | --- | --- |
| Once Upon a Time | Julie Garland | Alfred Brown |
| Once Upon a Time | Mickey Rooney | Alfred Brown |
| Once Upon a Time | Julie Garland | Muriel Humphreys |
| Once Upon a Time | Mickey Rooney | Muriel Humphreys |
| Moonlight | Humphrey Bogart | Alfred Brown |
| Moonlight | Julie Garland | Alfred Brown |

A movie can have more than one star and more than one producer. The primary key has to include all three fields, so the table is in BCNF. But values are repeated unnecessarily, because the star and the producer are not logically related.

The answer is a separate table for each logical relationship:

STARS

| *Movie | *Star |
| --- | --- |
| Once Upon a Time | Julie Garland |
| Once Upon a Time | Mickey Rooney |
| Moonlight | Humphrey Bogart |
| Moonlight | Julie Garland |

PRODUCERS

| *Movie | *Producer |
| --- | --- |
| Once Upon a Time | Alfred Brown |
| Once Upon a Time | Muriel Humphreys |
| Moonlight | Alfred Brown |

### Example: missing values

Another common design error is easily spotted by its many blank values. This table also does not comply with 3NF and BCNF. Some of its rows are:

| Dept Code | Project Num | Project Mgr ID | Equipment | Property ID |
| --- | --- | --- | --- | --- |
| IS | 36-272-TC | EN1-15 | CD-ROM | 657 |
| IS | | | VGA desktop monitor | 305 |
| AC | 35-152-TC | EN1-15 | | |
| AC | | | Dot-matrix printer | 358 |
| TW | 30-452-T3 | EN1-10 | 486 PC | 275 |
| TW | 30-457-T3 | EN1-15 | | |
| RI | | | Fax machine | 775 |

Projects and equipment are not logically related. They are related only through the department. Assuming that a project has only one manager and one department, the tables become:

- EQUIPMENT (*Property ID, Equipment, Dept Code)
- PROJECTS (*Project Num, Project Mgr ID, Dept Code)

These tables contain no null values and comply with 4NF.

## Fifth normal form (5NF)

A table is in **5NF** if it is in 4NF and there are no cyclic dependencies. It is also called **projection-join normal form**.

- A **cyclic dependency** can occur only when there is a multifield primary key consisting of three or more fields. For a key (A, B, C), it arises if the values are related in pairs: A and B, B and C, and A and C.
- A **projection** is a new table holding a subset of fields from an original table. When properly formed projections are joined, they must result in the same set of data that was in the original table.

### Example: buying

| *Buyer | *Product | *Company |
| --- | --- | --- |
| Chris | Jeans | Levi |
| Chris | Jeans | Wrangler |
| Chris | Shirts | Levi |
| Lori | Jeans | Levi |

A record is needed for every buyer who buys a product, for every company that makes that product. With 2 buyers, 2 products and 2 companies there are at most 2 × 2 × 2 = 8 records. With 20 buyers, 50 products and 100 companies there are potentially 20 × 50 × 100 = 100,000.

**Two tables are not enough.** If we split into BUYERS (Buyer, Product) and PRODUCTS (Product, Company) and join on Product, we get a record that is not in the original data: Lori buys jeans from Wrangler.

**Three tables are correct:**

BUYERS

| *Buyer | *Product |
| --- | --- |
| Chris | Jeans |
| Chris | Shirts |
| Lori | Jeans |

PRODUCTS

| *Product | *Company |
| --- | --- |
| Jeans | Wrangler |
| Jeans | Levi |
| Shirts | Levi |

COMPANIES

| *Buyer | *Company |
| --- | --- |
| Chris | Levi |
| Chris | Wrangler |
| Lori | Levi |

When BUYERS and PRODUCTS are joined by Product, and the result is joined to COMPANIES by Buyer and Company, the result is the original set of data.

> **[Added]** The split is valid only if this **join dependency** is a rule of the business: whenever a buyer buys a product, a company makes it, and the buyer buys from that company, then the buyer buys that product from that company. It cannot be concluded from sample rows alone.

## Key facts

- 4NF removes independent multivalued facts stored in one table.
- 5NF removes redundancy that can only be removed by splitting into three or more tables.

## Commonly confused

- **[Added] Functional and multivalued dependency:** A → B gives one value of B for each A. A →→ B gives a set of values of B, independent of the other attributes.

## Prerequisites

- [Boyce–Codd Normal Form](./boyce-codd-normal-form.md)
