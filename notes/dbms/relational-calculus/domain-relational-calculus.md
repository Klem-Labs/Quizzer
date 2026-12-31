---
title: Domain Relational Calculus
subject: dbms
topic: relational-calculus
source: dbms notes.pdf
source_pages: [25, 26]
printed_pages: ["4.26", "4.27"]
status: in_review
---

# Domain Relational Calculus

> **Placement focus:** Remember how DRC differs from TRC (**one variable per column**, not per row), that **only free variables appear left of `|`**, and that **safe DRC = safe TRC = relational algebra**.

## What a domain variable is

In **Domain Relational Calculus (DRC)**, each variable stands for a **single attribute value** (drawn from that column's domain) instead of a whole tuple.

| | Tuple Relational Calculus (TRC) | Domain Relational Calculus (DRC) |
| --- | --- | --- |
| Variable stands for | One whole **tuple** (`E`) | One **attribute value** (`I`, `F`, `L`, `S`) |
| Column access | Dot notation (`E.salary`) | Direct variable name (`S`) |
| Table membership | `E ∈ Employee` | Positional pattern: `⟨I, F, L, S⟩ ∈ Employee` |

## Form of a DRC query

$$\{\langle x_1, x_2, \ldots, x_n \rangle \mid P(x_1, x_2, \ldots, x_n)\}$$

- Position inside `⟨...⟩` matches the table's column order. For `Employee(EId, FName, LName, Salary)`, `⟨I, F, L, S⟩ ∈ Employee` maps `I → EId`, `F → FName`, `L → LName`, and `S → Salary`.
- **Free vs bound:** A quantifier ($\exists$ or $\forall$) **binds** a variable. Only the **free** variables appear to the left of `|`—every projected-away column must be bound by $\exists$ (or $\forall$).

## Two quick examples

Using `Employee(EId, FName, LName, Salary)` with `I, F, L, S`:

**1. Selection (all columns):** Employees with salary above 2000:

$$\{\langle I, F, L, S \rangle \mid \langle I, F, L, S \rangle \in Employee \wedge S > 2000\}$$

All four variables appear on the left, so all four stay free.

**2. Projection (just `EId`):** IDs of employees with salary between 1000 and 3000:

$$\{\langle I \rangle \mid \exists F, L, S\,(\langle I, F, L, S \rangle \in Employee \wedge S > 1000 \wedge S < 3000)\}$$

`F`, `L`, and `S` are bound by $\exists$; only `I` is free, so only `⟨I⟩` is returned.

**[Added]** **Joins in DRC:** Simply reuse the **same variable name** in two table patterns (e.g., reusing `Sid` in both `Sailors` and `Reserves`)—no explicit `R.sid = S.sid` is needed.

## Safety & expressive power

**[Added]** Same rule as TRC: every free variable must be bounded to finite relations (e.g., $\{\langle I, F, L, S \rangle \mid \neg(\langle I, F, L, S \rangle \in Employee)\}$ is **unsafe**). Safe DRC, safe TRC, and relational algebra have the **exact same expressive power**.

## Key facts

- DRC variables stand for **single attribute values** (domains).
- Position inside `⟨...⟩` maps to column order in the schema.
- Only **free** variables appear to the left of `|`; unused fields are bound with $\exists$ or $\forall$.
- Safe TRC, safe DRC, and relational algebra have the **same expressive power**.

## Commonly confused

- **TRC vs DRC notation:** TRC writes $E.salary$; DRC writes the scalar variable $S$.
- **Single-table myth:** DRC can express multi-table joins simply by sharing a variable name across predicates.

## Prerequisites

- [Tuple Relational Calculus](./tuple-relational-calculus.md)
