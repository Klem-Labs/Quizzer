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

In domain relational calculus (DRC), variables range over the domains of attributes, not over tuples.

## Form of a DRC query

$$\{\langle x_1, x_2, \ldots, x_n \rangle \mid P(\langle x_1, x_2, \ldots, x_n \rangle)\}$$

The result includes all tuples $\langle x_1, x_2, \ldots, x_n \rangle$ that make the formula $P$ true.

1. Tuple and domain relational calculus are semantically similar.
2. In TRC, a variable stands for a whole tuple, and field referencing is used to select tuple parts. In DRC, there is an explicit variable for each field.
3. A formula is defined recursively. It starts with simple atomic formulas and expands them using the logical connectives.

## Free and bound variables

The use of a quantifier ∃x or ∀x in a formula is said to **bind** x. A variable that is not bound is **free**.

The variables $x_1, \ldots, x_n$ to the left of "|" must be the only free variables in the formula $P$.

## Examples

These use the Employee table from [Tuple Relational Calculus](./tuple-relational-calculus.md#examples-on-employee). I, F, L and S stand for EId, FName, LName and Salary.

**Query 1:** Display the employees whose salary is above 2000.

$$\{\langle I, F, L, S \rangle \mid \langle I, F, L, S \rangle \in Employee \wedge S > 2000\}$$

**Query 2:** Display the EIds of employees whose salary is above 1000 and below 3000.

$$\{\langle I \rangle \mid \exists F, L, S\,(\langle I, F, L, S \rangle \in Employee \wedge S > 1000 \wedge S < 3000)\}$$

F, L and S are bound by ∃. Only I is free, so only I appears on the left.

## Key facts

- DRC variables stand for single attribute values.
- Only the free variables appear in the result.
- **[Added]** Safe TRC, safe DRC and relational algebra have the same expressive power.

## Commonly confused

- **TRC and DRC notation:** TRC writes $E.salary$, DRC writes the variable $S$.

## Prerequisites

- [Tuple Relational Calculus](./tuple-relational-calculus.md)
