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

## Relational calculus

Relational calculus defines the information to be retrieved, without a specific series of operations. Relational algebra, in contrast, defines the sequence of operations. Relational calculus is closer to how users would formulate queries, in terms of information requirements.

It is based on predicate logic and gives the usual quantifiers to construct complex queries. There are two kinds:

| | Variables range over |
| --- | --- |
| Tuple relational calculus (TRC) | Tuples |
| Domain relational calculus (DRC) | Domains of attributes |

## Form of a TRC query

$$\{t \mid P(t)\}$$

This is the set of all tuples $t$ such that predicate $P$ is true for $t$. $t$ is a tuple variable, and $t[A]$ or $t.A$ denotes the value of $t$ on attribute $A$.

## Quantifiers

- **Universal, ∀ ("for all"):** $\forall x\,(P(x))$ is true only if $P(x)$ is true for every $x$ in the universe.
- **Existential, ∃ ("there exists"):** $\exists x\,(P(x))$ is true if $P(x)$ is true for at least one $x$ in the universe.

$a \Rightarrow b$ means that if $a$ is true, $b$ must be true.

| Formula | Short form | Meaning |
| --- | --- | --- |
| $\forall x\,(x \in Boats \Rightarrow x.color = \text{'Red'})$ | $\forall x \in Boats\,(x.color = \text{'Red'})$ | Every boat is red |
| $\exists x\,(x \in Boats \wedge x.color = \text{'Red'})$ | $\exists x \in Boats\,(x.color = \text{'Red'})$ | Some boat is red |

> **[Corrected]** The source prints ∃ instead of ∀ in the short form of the first row.

## Examples on Employee

| EId | FName | LName | Salary |
| --- | --- | --- | --- |
| 201 | John | James | 3000 |
| 202 | Brat | Frank | 2000 |
| 203 | Mary | Jennifer | 3000 |
| 204 | Adam | Borg | 2000 |
| 205 | Smith | Joyce | 1000 |

**Query 1:** Display the employees whose salary is above 2000.

$$\{E \mid E \in Employee \wedge E.salary > 2000\}$$

Result: employees 201 and 203.

> **[Corrected]** The source writes $\{E \mid \exists E \in Employee\,(\ldots)\}$. The result variable must be free, so it cannot be bound by ∃.

**Query 2:** Display the ids of employees whose salary is above 1000 and below 3000.

$$\{P \mid \exists E \in Employee\,(E.salary > 1000 \wedge E.salary < 3000 \wedge P.EId = E.EId)\}$$

P is a tuple with the single attribute EId. **[Added]** Result: 202 and 204.

## Examples on Sailors

| Sid | Sname | Rating | Age |
| --- | --- | --- | --- |
| 28 | yuppy | 9 | 35 |
| 35 | rubber | 8 | 55 |
| 44 | grove | 5 | 35 |
| 58 | rusty | 10 | 35 |

**1. Find all sailors with a rating above 8.**

$$\{S \mid S \in Sailors \wedge S.rating > 8\}$$

Result: sailors 28 and 58.

**2. Find names and ages of sailors with a rating above 8.**

$$\{R \mid \exists S \in Sailors\,(S.rating > 8 \wedge R.sname = S.sname \wedge R.age = S.age)\}$$

Result: (yuppy, 35) and (rusty, 35).

### Join

**3. Find sailors rated above 7 who have reserved boat 103.**

$$\{S \mid S \in Sailors \wedge S.rating > 7 \wedge \exists R\,(R \in Reserves \wedge R.sid = S.sid \wedge R.bid = 103)\}$$

**4. Find sailors rated above 7 who have reserved a red boat.**

$$\{S \mid S \in Sailors \wedge S.rating > 7 \wedge \exists R\,(R \in Reserves \wedge R.sid = S.sid \wedge \exists B\,(B \in Boats \wedge B.bid = R.bid \wedge B.color = \text{'Red'}))\}$$

### Division

**5. Find sailors who have reserved all boats.**

$$\{S \mid S \in Sailors \wedge \forall B \in Boats\,(\exists R \in Reserves\,(S.sid = R.sid \wedge B.bid = R.bid))\}$$

> **[Corrected]** The source leaves out $S \in Sailors$ here, so $S$ would not be restricted to sailors.

## Key facts

- Relational calculus is non-procedural. Relational algebra is procedural.
- "For all" queries use ∀ in calculus and division in algebra.
- ∀ is used with ⇒, and ∃ with ∧.

## Commonly confused

- **[Added] Safe and unsafe queries:** $\{t \mid \neg(t \in Employee)\}$ describes infinitely many tuples and is unsafe. Relational algebra and safe relational calculus have the same expressive power.

## Prerequisites

- [Relational Algebra, Select and Project](../relational-algebra/select-and-project.md)
- [Cartesian Product, Join and Division](../relational-algebra/cartesian-product-join-and-division.md)
