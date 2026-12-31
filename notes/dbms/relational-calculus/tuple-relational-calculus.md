---
title: Tuple Relational Calculus
subject: dbms
topic: relational-calculus
source: dbms notes.pdf
source_pages: [24, 25]
printed_pages: ["4.25", "4.26"]
status: in_review
---

# Tuple Relational Calculus

> **Placement focus:** Interviews rarely ask you to write long formal-logic queries from scratch. Know the core ideas—**declarative vs procedural**, **TRC vs DRC**, **free vs bound variables**, **safe vs unsafe queries**, and **equal expressive power with relational algebra**.

## What relational calculus is

**Relational calculus** is a **non-procedural (declarative)** query language: you say *what* rows you want, not *how* to fetch them. Relational algebra, in contrast, is **procedural**—it gives the step-by-step sequence of operators.

| | Relational Algebra (RA) | Relational Calculus (TRC / DRC) |
| --- | --- | --- |
| Style | **Procedural** (*how*) | **Declarative** (*what*) |
| Specifies execution order? | Yes | No |
| Output | Set (no duplicates) | Set (no duplicates) |
| Practical role | Used by the DBMS optimizer | Conceptual basis for SQL |

Two variants exist, differing only in what a variable represents:

| Variant | Variables range over | Attribute access |
| --- | --- | --- |
| **Tuple Relational Calculus (TRC)** | Whole **tuples** (rows) | `t.salary` or `t[salary]` |
| **Domain Relational Calculus (DRC)** | Single **attribute values** | Separate variable per column |

## Reading a TRC query

$$\{t \mid P(t)\}$$

Read it aloud: *"The set of all tuples `t` such that condition `P(t)` is true."*

Quick symbol guide:

| Symbol | Meaning |
| --- | --- |
| $t \in R$ | `t` is a row in table `R` |
| $\wedge$ / $\vee$ / $\neg$ | AND / OR / NOT |
| $\exists x$ | There **exists** at least one `x` |
| $\forall x$ | For **every** `x` |
| $\Rightarrow$ | If…then (pairs with $\forall$) |

### Free vs bound variables

A quantifier ($\exists$ or $\forall$) **binds** a helper variable inside its parentheses. Everything else is **free**.

- The result variable left of `|` **must be free**:
  - **Wrong:** $\{E \mid \exists E \in Employee\,(E.salary > 2000)\}$ (`E` is bound by $\exists$).
  - **Right:** $\{E \mid E \in Employee \wedge E.salary > 2000\}$ (`E` is free).

> **[Corrected]** The source prints $\exists$ on the result variable in Query 1 and omits $S \in Sailors$ in the division example.

## Three short examples

**1. Filter rows (selection):** Employees earning over 2000:

$$\{E \mid E \in Employee \wedge E.salary > 2000\}$$

**2. Pick specific columns (projection):** Only the `EId` of employees earning between 1000 and 3000:

$$\{P \mid \exists E \in Employee\,(E.salary > 1000 \wedge E.salary < 3000 \wedge P.EId = E.EId)\}$$

**3. Match another table (join / "for all"):**
- *Sailors rated > 7 who reserved boat 103:*
  $$\{S \mid S \in Sailors \wedge S.rating > 7 \wedge \exists R \in Reserves\,(R.sid = S.sid \wedge R.bid = 103)\}$$
- *Sailors who reserved **all** boats (division equivalent):*
  $$\{S \mid S \in Sailors \wedge \forall B \in Boats\,(\exists R \in Reserves\,(S.sid = R.sid \wedge B.bid = R.bid))\}$$

**[Added]** Note the two standard quantifier pairings: **$\forall$ pairs with $\Rightarrow$**, and **$\exists$ pairs with $\wedge$**.

## Safe queries & expressive power

**[Added]** A query is **safe** if it is guaranteed to return a **finite** result for every finite database.

| Query | Safe? | Why |
| --- | --- | --- |
| $\{t \mid \neg(t \in Employee)\}$ | **No (unsafe)** | Infinitely many tuples are not in `Employee` |
| $\{t \mid t \in A \vee t.salary = 5000\}$ | **No (unsafe)** | Unguarded $\vee$ allows infinitely many tuples outside `A` |
| $\{t \mid t \in A \wedge \neg(t \in B)\}$ | **Yes (safe)** | Bounded by `t ∈ A` (set difference $A - B$) |
| $\{t \mid t \in A \vee t \in B\}$ | **Yes (safe)** | Both sides bounded by finite tables ($A \cup B$) |

**Key theorem (relational completeness):** Safe TRC, safe DRC, and Relational Algebra all have the **exact same expressive power**.

## How this connects to SQL *(preview)*

**[Added]** SQL is covered next in [SQL](../sql/sql-basics.md)—for placements, this connection is the main takeaway:

| TRC idea | SQL idea |
| --- | --- |
| Range guard `S ∈ Sailors` | `FROM Sailors S` (keeps results finite/safe) |
| Set output `{...}` | `SELECT DISTINCT ...` (plain SQL keeps duplicates) |
| $\exists$ / $\neg\exists$ / $\forall$ | `EXISTS` / `NOT EXISTS` / double `NOT EXISTS` |

## Key facts

- Relational calculus is **declarative** (*what*); relational algebra is **procedural** (*how*).
- TRC variables range over **whole tuples**; DRC variables range over **single attribute values**.
- Only **free** variables may appear to the left of `|`.
- **Safe TRC, safe DRC, and relational algebra** have equal expressive power (relationally complete).
- An **unsafe** query (like $\{t \mid \neg(t \in Employee)\}$) can return infinitely many tuples.

## Commonly confused

- **Safe vs unsafe queries:** Negation is safe only when anchored to a finite relation (e.g., $t \in A \wedge \neg(t \in B)$), never on its own.
- **Calculus vs algebra:** Calculus specifies *what* result is wanted; the DBMS translates it to procedural relational algebra to optimize execution.
- **Set vs bag semantics:** Relational calculus always drops duplicates; SQL keeps duplicates unless you ask for `DISTINCT`.

## Prerequisites

- [Relational Algebra, Select and Project](../relational-algebra/select-and-project.md)
- [Cartesian Product, Join and Division](../relational-algebra/cartesian-product-join-and-division.md)
