---
title: Relational Algebra, Select and Project
subject: dbms
topic: relational-algebra
source: dbms notes.pdf
source_pages: [20, 21]
printed_pages: ["4.21", "4.22"]
status: in_review
---

# Relational Algebra, Select and Project

## Relational algebra

1. It is a set of operators (unary or binary) that take relation instances as arguments and return new relations.
2. It gives a procedural method of specifying a retrieval query.
3. It forms the core component of a relational query engine.
4. SQL queries are internally translated into relational algebra expressions.
5. It provides a framework for query optimization.

![An SQL query becomes a relational algebra expression, then a query expression plan, then executable code](./assets/role-of-relational-algebra.svg)

The input of an operation is one or more relations, and the output is one relation.

| Unary operators | Binary operators |
| --- | --- |
| Select, Project | Union, Intersection, Difference, Join, Divide, Cartesian product |

The examples below use the relation **Person**:

| Id | Name | Address | Hobby |
| --- | --- | --- | --- |
| 112 | John | 12, SP Road | Stamp collection |
| 113 | John | 12, SP Road | Coin collection |
| 114 | Mary | 16, SP Road | Painting |
| 115 | Brat | 18, GP Road | Stamp collection |

## Select operator (σ)

Select is a unary operator that selects those tuples of a relation that satisfy a given condition.

$$\sigma_\theta(r)$$

Here σ (sigma) is the select operator, θ is the selection condition and $r$ is the relation. The result has the same scheme as $r$ and consists of the tuples in $r$ that satisfy θ.

**Example:** $\sigma_{Hobby = \text{'Stamp collection'}}(Person)$

| Id | Name | Address | Hobby |
| --- | --- | --- | --- |
| 112 | John | 12, SP Road | Stamp collection |
| 115 | Brat | 18, GP Road | Stamp collection |

A selection condition can use the operators <, ≤, >, ≥, = and ≠ in these forms:

1. attribute operator attribute
2. attribute operator constant, for example Salary ≥ 1000
3. condition AND/OR condition, for example (Experience > 3) AND (Age < 58)
4. NOT condition

More examples:

| Expression | Tuples returned |
| --- | --- |
| $\sigma_{Id > 112 \text{ OR } Hobby = \text{'Painting'}}(Person)$ | Id greater than 112, or hobby is painting |
| $\sigma_{Id > 112 \text{ AND } Id < 115}(Person)$ | Id greater than 112 and less than 115 |
| $\sigma_{\text{NOT}(Hobby = \text{'Painting'})}(Person)$ | Hobby is not painting |
| $\sigma_{Hobby \neq \text{'Painting'}}(Person)$ | The same as the previous expression |

## Project operator (π)

Project is a unary operator that keeps only the required attributes of a relation and discards the others.

$$\pi_{A_1, A_2, \ldots, A_k}(r)$$

$A_1, \ldots, A_k$ is a list of desired attributes in the scheme of $r$.

**Example 1:** $\pi_{Name}(Person)$ returns John, Mary, Brat. John appears once, because projection eliminates duplicates.

**Example 2:** $\pi_{Name, Address}(Person)$

| Name | Address |
| --- | --- |
| John | 12, SP Road |
| Mary | 16, SP Road |
| Brat | 18, GP Road |

## Combining operators

Get the Ids and names of persons whose hobby is either stamp collection or coin collection:

$$\pi_{Id, Name}(\sigma_{Hobby = \text{'Stamp collection'} \text{ OR } Hobby = \text{'Coin collection'}}(Person))$$

| Id | Name |
| --- | --- |
| 112 | John |
| 113 | John |
| 115 | Brat |

> **[Corrected]** The source leaves out the row (113, John). It is not a duplicate of (112, John), because the Id differs.

## Key facts

- Select picks rows. Project picks columns.
- Select keeps the scheme of the relation. Project removes duplicates.
- **[Added]** Selections commute: $\sigma_a(\sigma_b(r)) = \sigma_b(\sigma_a(r)) = \sigma_{a \wedge b}(r)$.

## Commonly confused

- **Relational select and SQL SELECT:** σ corresponds to the WHERE clause. The SQL SELECT list corresponds to π. **[Added]** SQL keeps duplicates unless DISTINCT is given.

## Prerequisites

- [Relations and Schemas](../relational-model/relations-and-schemas.md)
