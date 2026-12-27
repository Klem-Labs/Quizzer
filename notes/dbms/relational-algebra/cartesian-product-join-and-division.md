---
title: Cartesian Product, Join and Division
subject: dbms
topic: relational-algebra
source: dbms notes.pdf
source_pages: [20, 23, 29]
printed_pages: ["4.21", "4.24", "4.30"]
status: in_review
---

# Cartesian Product, Join and Division

## Cartesian product (×)

The Cartesian product of two sets is the set of all ordered pairs such that the first element comes from the first set and the second from the second set. For $S_1 = \{1, 2, 3\}$ and $S_2 = \{4, 5, 6\}$:

$$S_1 \times S_2 = \{(1,4), (1,5), (1,6), (2,4), (2,5), (2,6), (3,4), (3,5), (3,6)\}$$

For relations, it combines every tuple of one relation with every tuple of the other. It is also known as the **cross product**. The result consists of all the attributes of both relations. It is a binary operation, but the relations need not be union compatible.

The two relations must have no common attribute names. If they do, we must first use the RENAME operator to rename attributes. **[Added]** Rename is written ρ (rho): $\rho_{S(B_1, \ldots, B_n)}(R)$ renames the relation to S and its attributes to $B_1, \ldots, B_n$.

**Example:**

R:

| A | B |
| --- | --- |
| x1 | x2 |
| x3 | x4 |

S:

| C | D |
| --- | --- |
| y1 | y2 |
| y3 | y4 |

R × S:

| A | B | C | D |
| --- | --- | --- | --- |
| x1 | x2 | y1 | y2 |
| x1 | x2 | y3 | y4 |
| x3 | x4 | y1 | y2 |
| x3 | x4 | y3 | y4 |

> **[Added]** If R has $m$ tuples and $a$ attributes, and S has $n$ tuples and $b$ attributes, then R × S has $m \times n$ tuples and $a + b$ attributes.

**Example with a common attribute:** For Transcript (StuId, CourseCode, Semester, Grade) and Teaching (ProfId, CourseCode, Semester), the expression

$$\pi_{StuId, CourseCode}(Transcript) \times \pi_{ProfId, CourseCode}(Teaching)$$

has the columns StuId, CourseCode, ProfId, CourseCode. **[Added]** One of the CourseCode attributes has to be renamed first.

## Join (⋈)

> **[Added]** The source lists join and division as relational operators but does not define them. The rest of this note is added.

A **theta join** is a Cartesian product followed by a selection:

$$R \bowtie_\theta S = \sigma_\theta(R \times S)$$

- An **equijoin** is a theta join whose condition uses only =.
- A **natural join** $R \bowtie S$ is an equijoin on all attributes with the same name, with the repeated columns removed.
- **Outer joins** also keep unmatched tuples and pad them with NULL: left (⟕), right (⟖) and full (⟗).

Worked join results are in [SQL Joins](../sql/joins.md).

**[Added] Worked join example:** Given **Emp** (3 rows) and **Dept** (2 rows):

| EId | EName | DId |
| --- | --- | --- |
| 1 | Ana | 10 |
| 2 | Bala | 20 |
| 3 | Cara | 10 |

| DId | DName | City |
| --- | --- | --- |
| 10 | CS | Pune |
| 20 | EE | Delhi |

- **Cartesian product** $Emp \times Dept$ has $3 \times 2 = 6$ rows (and 6 columns, with two `DId` columns after renaming).
- **Natural join** $Emp \bowtie Dept$ matches on `DId` and keeps `DId` once (3 rows, 5 columns):

| EId | EName | DId | DName | City |
| --- | --- | --- | --- | --- |
| 1 | Ana | 10 | CS | Pune |
| 2 | Bala | 20 | EE | Delhi |
| 3 | Cara | 10 | CS | Pune |

An **equijoin** $Emp \bowtie_{Emp.DId = Dept.DId} Dept$ returns the same 3 rows but keeps both `Emp.DId` and `Dept.DId` (6 columns).

## Division (÷)

**[Added]** Division answers queries with "for all". For $R(A, B)$ and $S(B)$, $R \div S$ returns every value of A that is paired in R with every value of B in S.

| Reserves: Sid | Reserves: Bid |
| --- | --- |
| 28 | 101 |
| 28 | 102 |
| 35 | 101 |

With Boats(Bid) = {101, 102}, Reserves ÷ Boats = {28}. Only sailor 28 has reserved all boats.

Division can be written with the fundamental operators:

$$R \div S = \pi_A(R) - \pi_A((\pi_A(R) \times S) - R)$$

**[Added] Step-by-step evaluation of `Reserves ÷ Boats`:**

| Step | Expression | Result |
| --- | --- | --- |
| 1 | $\pi_{Sid}(Reserves)$ | `{(28), (35)}` |
| 2 | $\pi_{Sid}(Reserves) \times Boats$ | `{(28, 101), (28, 102), (35, 101), (35, 102)}` |
| 3 | $(\pi_{Sid}(Reserves) \times Boats) - Reserves$ | `{(35, 102)}` (missing pair) |
| 4 | $\pi_{Sid}(\text{step 3})$ | `{(35)}` (disqualified sailors) |
| 5 | $\pi_{Sid}(Reserves) - \pi_{Sid}(\text{step 3})$ | **`{(28)}`** |

## Key facts

- Cartesian product does not need union compatible relations.
- **[Added]** The fundamental operators are σ, π, ∪, −, × and ρ. Join, intersection and division can be derived from them.

## Commonly confused

- **[Added] Natural join with no common attributes:** it becomes a Cartesian product, not an empty relation.
- **[Added] Equijoin and natural join:** an equijoin keeps both join columns, a natural join keeps one.

## Prerequisites

- [Relational Algebra, Select and Project](./select-and-project.md)
- [Set Operators](./set-operators.md)
