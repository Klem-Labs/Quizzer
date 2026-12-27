---
title: Keys
subject: dbms
topic: relational-model
source: dbms notes.pdf
source_pages: [9, 10, 26, 27]
printed_pages: ["4.10", "4.11", "4.27", "4.28"]
status: in_review
---

# Keys

Keys are used to establish and identify relationships between tables, and to ensure that each record within a table can be uniquely identified by one or more columns.

## Super key

A relation is a set of tuples, so no two tuples can have the same combination of values for all their attributes. Usually there are also smaller subsets of attributes with this property. A set of attributes $SK$ is a **super key** of $R$ if, for any two distinct tuples $t_1$ and $t_2$ in a relation state of $R$:

$$t_1[SK] \neq t_2[SK]$$

> **[Corrected]** The source prints this constraint with "=" instead of "≠".

Every relation has at least one default super key, the set of all its attributes. A table can have any number of super keys.

**Example:** In a customer table (Name, Customer Id, SSN, Address, DOB) where uniqueness is guaranteed only for SSN, some of the super keys are {Name, SSN, DOB} and {Customer Id, Name, SSN}.

## Key (minimal super key)

A **key** $K$ is a super key with the additional property that removing any attribute from $K$ leaves a set that is not a super key any more. So a key satisfies two constraints:

1. Two distinct tuples in any state of the relation cannot have identical values for all the attributes in the key.
2. No attribute can be removed while the uniqueness constraint still holds.

The first condition applies to both keys and super keys. The second is required only for keys.

**Example:** In the [EMPLOYEE relation](./relations-and-schemas.md#relation), {EId} is a key because no two employees can have the same EId. Any set of attributes that includes EId is a super key, such as {EId, HomePhone, Name}, {EId, Age, Salary} and {Name, EId, Address}. {EId, Name, Age} is not a key, because removing Name, Age or both still leaves a super key.

Any super key formed from a single attribute is also a key.

## Candidate key

A relation schema may have more than one key. Each of them is called a **candidate key**. Candidate keys are a special subset of the super keys. A candidate key must have:

- Unique values
- No null values
- The minimum number of fields needed to ensure uniqueness
- The ability to uniquely identify each record in the table

**Example:** Student

| StudentId | First name | Last name | Course Id |
| --- | --- | --- | --- |
| CS00345 | Jim | Black | C2 |
| CS00254 | Carry | Norris | C1 |
| CS00349 | Peter | Murray | C1 |
| CS00196 | John | Mc Cloud | C3 |
| CS00489 | Brat | Holland | C4 |
| CS00553 | Mary | Smith | C5 |

StudentId uniquely identifies the students, so it is a candidate key.

> **[Corrected]** The source also calls first name, last name and their combination candidate keys, and lists Name and HomePhone as candidate keys of EMPLOYEE. They only happen to be unique in the sample rows. A key must hold in every valid state of the relation, and two people can share a name or a home phone.

## Primary and alternative keys

The **primary key** is the candidate key chosen as the main key of the table. It must contain a unique value for each row and cannot contain null values. In the example above, it is StudentId.

The candidate keys that are not selected are known as **secondary** or **alternative keys**.

## Composite key

A key that consists of two or more attributes is called a **composite key**, or composite primary key.

| Cust-Id | Order-Id | Sale-details |
| --- | --- | --- |
| C1 | O-2 | Sold |
| C1 | O-3 | Sold |
| C2 | O-2 | Sold |
| C2 | O-3 | Sold |

The composite primary key is {Cust-Id, Order-Id}. Neither column is unique alone.

## Foreign key

A **foreign key** is a column or group of columns that provides connectivity between data in two tables. The referential integrity constraint is derived from it.

**Example:** Emp(EId, EName, Dept-No) and Dept(Dept-No, DName). Dept-No is the primary key of Dept and a foreign key in Emp.

For any value in a foreign key column, a corresponding value should exist in the linked table. An incorrect insertion or deletion destroys the relationship between the two tables. The formal rules are in [Integrity Constraints](./integrity-constraints.md#referential-integrity).

## Counting super keys

**[Added]** For a relation with $n$ attributes, a single candidate key $K$ of size $k$ generates $2^{n-k}$ super keys (every subset of the remaining $n - k$ attributes can be added to $K$). With multiple candidate keys, use **inclusion–exclusion** so super keys containing more than one candidate key are not counted twice.

**Example:** On $R(A, B, C, D)$ ($n = 4$):

| Candidate keys | Calculation | Super keys |
| --- | --- | --- |
| $\{A\}$ | $2^{4-1}$ | **8** |
| $\{A\}, \{B\}$ (disjoint) | $2^{3} + 2^{3} - 2^{4-2} = 8 + 8 - 4$ | **12** |
| $\{A, B\}, \{B, C\}$ (overlapping) | $2^{4-2} + 2^{4-2} - 2^{4-3} = 4 + 4 - 2$ | **6** |

Notice that for $\{A, B\}$ and $\{B, C\}$, their union is $\{A, B, C\}$ (size 3, not 4), so the overlap term is $2^{4-3} = 2$: $\{A, B, C\}$ and $\{A, B, C, D\}$.

## Key facts

- Primary key ⊆ candidate keys ⊆ super keys.
- A candidate key is a minimal super key.
- The set of all attributes is always a super key.

## Commonly confused

- **Minimal and smallest:** **[Added]** minimal means that no attribute can be removed. A candidate key with three attributes can exist beside one with a single attribute.
- **Primary key and foreign key:** a primary key must be unique and not null. **[Added]** A foreign key may repeat, and may be null unless declared otherwise.

## Prerequisites

- [Relations and Schemas](./relations-and-schemas.md)
