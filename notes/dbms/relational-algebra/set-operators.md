---
title: Set Operators
subject: dbms
topic: relational-algebra
source: dbms notes.pdf
source_pages: [21, 22, 23]
printed_pages: ["4.22", "4.23", "4.24"]
status: in_review
---

# Set Operators

Union (∪), intersection (∩) and set difference (−) are called **set operators**. The result of combining two relations with a set operator is a relation, so all its elements must be tuples having the same structure. Hence set operations are limited to union compatible relations.

## Union compatible relations

Two relations are **union compatible** if:

1. Both have the same number of columns.
2. The names of the attributes are the same.
3. Corresponding attributes have the same type and domain.

> **[Added]** Many texts require only the same number of attributes and matching domains, and take the names from the first relation. SQL also matches columns by position, not by name.

**Example:** Person (SSN, Name, Address, Hobby) and Professor (Id, Name, Office, Phone) are not union compatible.

## Worked example

**R**

| Roll no. | Name | Semester | Percentage |
| --- | --- | --- | --- |
| 22 | Arun | 7 | 45% |
| 31 | Bindu | 6 | 55% |
| 58 | Sita | 5 | 35% |

**S**

| Roll no. | Name | Semester | Percentage |
| --- | --- | --- | --- |
| 28 | Suresh | 4 | 65% |
| 31 | Bindu | 6 | 55% |
| 44 | Pinky | 4 | 75% |
| 58 | Sita | 5 | 35% |

### Union

$R \cup S$ consists of all tuples that appear in R or S or both, without repetition.

| Roll no. | Name | Semester | Percentage |
| --- | --- | --- | --- |
| 22 | Arun | 7 | 45% |
| 31 | Bindu | 6 | 55% |
| 58 | Sita | 5 | 35% |
| 44 | Pinky | 4 | 75% |
| 28 | Suresh | 4 | 65% |

> **[Corrected]** The source prints the last row as (28, Sita, 5, 35%). Roll no. 28 in S is Suresh.

### Intersection

$R \cap S$ consists of all tuples that appear in both R and S.

| Roll no. | Name | Semester | Percentage |
| --- | --- | --- | --- |
| 31 | Bindu | 6 | 55% |
| 58 | Sita | 5 | 35% |

### Difference

$R - S$ consists of all tuples that appear in R and not in S.

| Result | Roll no. | Name | Semester | Percentage |
| --- | --- | --- | --- | --- |
| $R - S$ | 22 | Arun | 7 | 45% |
| $S - R$ | 28 | Suresh | 4 | 65% |
| $S - R$ | 44 | Pinky | 4 | 75% |

Difference has a direction, just as subtraction does in ordinary arithmetic: $R - S \neq S - R$ in general.

## Set operators in SQL

Duplicate rows are always eliminated from the result of UNION, INTERSECT and EXCEPT. SQL also provides UNION ALL, INTERSECT ALL and EXCEPT ALL, where duplicates are retained.

## Key facts

- All three operators need union compatible relations and eliminate duplicates.
- Union and intersection are commutative. Difference is not.
- **[Added]** $R \cap S = R - (R - S)$, so intersection is not a fundamental operator.

## Commonly confused

- **UNION and UNION ALL:** only UNION ALL keeps duplicates.

## Prerequisites

- [Relational Algebra, Select and Project](./select-and-project.md)
