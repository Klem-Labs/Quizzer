---
title: Relations and Schemas
subject: dbms
topic: relational-model
source: dbms notes.pdf
source_pages: [7, 8, 9]
printed_pages: ["4.8", "4.9", "4.10"]
status: in_review
---

# Relations and Schemas

The **relational model** represents the database as a collection of relations. When a relation is thought of as a table of values, each row represents a collection of related data values, a fact that typically corresponds to a real-world entity. The table name and column names help in interpreting the meaning of the values.

| Formal term | Informal term |
| --- | --- |
| Relation | Table |
| Tuple | Row |
| Attribute | Column header |

## Aspects of the relational model

1. **Structural aspect:** the data in the database is perceived by the user as tables.
2. **Integrity aspect:** those tables have to satisfy certain integrity constraints.
3. **Manipulative aspect:** the operators available for manipulating those tables derive tables from tables. The most important are SELECT, PROJECT and JOIN.

## Domain

A **domain** is a set of atomic values. It is given a name, a data type and a format. Additional information for interpreting the values can also be given, for example the units of measurement for person weights.

Examples of logical definitions of domains:

1. Telephone numbers: the set of valid numbers in a particular country.
2. Employee id numbers: the set of valid employee numbers in a company.
3. Names: the set of character strings that represent names of persons.
4. Grade-point average: real numbers between 0 and 4.
5. Research department codes: the set of codes such as CS, CHE and AM.

## Relation schema

A **relation schema** $R(A_1, A_2, \ldots, A_n)$ is made up of a relation name $R$ and a list of attributes. Each attribute $A_i$ is the name of a role played by some domain $D$, denoted $\text{dom}(A_i)$. The **degree** of a relation is the number of attributes $n$ of its schema.

**Example:** A schema of degree 7:

```text
EMPLOYEE (Name: String, EId: INT, HomePhone: INT, Address: String,
          OfficePhone: String, Age: Real, Salary: INT)
```

## Relation

A **relation** (relation state) $r(R)$ is a set of n-tuples $r = \{t_1, t_2, \ldots, t_m\}$. Each tuple is an ordered list of values $t = \langle v_1, v_2, \ldots, v_n \rangle$, where each $v_i$ is an element of $\text{dom}(A_i)$ or a special null value. The $i$th value of $t$ is referred to as $t[A_i]$.

Equivalently, $r(R)$ is a subset of the Cartesian product of the domains that define $R$:

$$r(R) \subseteq \text{dom}(A_1) \times \text{dom}(A_2) \times \cdots \times \text{dom}(A_n)$$

**EMPLOYEE relation**

| Name | EId | Home Phone | Address | Office Phone | Age | Salary |
| --- | --- | --- | --- | --- | --- | --- |
| Mahesh | 30-01 | 870-223366 | Warangal | NULL | 35 | 40 k |
| Ramesh | 30-02 | 040-226633 | Hyderabad | NULL | 36 | 40 k |
| Suresh | 30-03 | 040-663322 | Kolkata | 040-331123 | 35 | 42 k |
| Dinesh | 30-04 | 040-772299 | Bangalore | 040-321643 | 36 | 40 k |

> **[Added]** The **cardinality** of a relation is its number of tuples, here 4.

## Characteristics of relations

### Ordering of tuples

A relation is a set of tuples, so its tuples have no particular order. Records in a file, or rows of a displayed table, do have an order. Tuple ordering is not part of the relation definition because a relation represents facts at a logical level. Many logical orders can be specified on the same relation, for example by Name, EId or Age.

### Atomic values

Each value in a tuple is atomic, that is, not divisible into components. Hence composite and multivalued attributes are not allowed. This is sometimes called the **flat relational model**. Multivalued attributes must be represented by separate relations, and composite attributes only by their simple components.

### NULL in tuples

NULL represents the value of an attribute that may be unknown or may not apply to a tuple:

- **Not applicable:** a student has no office, so the office phone is NULL.
- **Unknown:** a NULL home phone means either that the student has no home phone, or that they have one but we do not know it.

## Key facts

- A relation is a set, so it has no duplicate tuples and no tuple order.
- Degree is the number of attributes. **[Added]** Cardinality is the number of tuples.
- Every value is atomic or NULL.

## Commonly confused

- **[Added] Cardinality of a relation and mapping cardinality:** the first counts tuples, the second describes how entities are associated in the ER model.
- **NULL and zero or an empty string:** **[Added]** NULL is the absence of a value, not a value.

## Prerequisites

- [Database Concepts](../database-fundamentals/database-concepts.md)
