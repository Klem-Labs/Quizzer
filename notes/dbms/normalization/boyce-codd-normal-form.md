---
title: Boyce–Codd Normal Form
subject: dbms
topic: normalization
source: dbms notes.pdf
source_pages: [54, 55]
printed_pages: ["4.55", "4.56"]
status: in_review
---

# Boyce–Codd Normal Form

A table is in **Boyce–Codd normal form (BCNF)** if it is in 3NF and all determinants are candidate keys.

> **[Added]** Precisely: for every non-trivial FD X → A, X is a super key. BCNF drops the exception that 3NF makes for prime attributes.

BCNF can be thought of as a "new" third normal form. It covers situations that 3NF does not address, which arise when there are overlapping candidate keys.

## Example

A college table holds information about courses, students and teaching assistants (TAs), with these business rules:

1. Each course can have many students.
2. Each student can take many courses.
3. Each course can have multiple TAs.
4. Each TA is associated with only one course.
5. For each course, each student has one TA.

**COURSES_STUDENTS_TAs**

| CourseNum | Student | TA |
| --- | --- | --- |
| ENG101 | Jones | Clark |
| ENG101 | Grayson | Chen |
| ENG101 | Samara | Chen |
| MAT350 | Grayson | Powers |
| MAT350 | Jones | O'Shea |
| MAT350 | Berg | Powers |

The functional dependencies are:

- {CourseNum, Student} → TA (rule 5)
- TA → CourseNum (rule 4)

The candidate keys are {CourseNum, Student} and {Student, TA}. They overlap in Student.

- **The table is in 3NF**, because every attribute is part of some candidate key.
- **It is not in BCNF**, because TA is a determinant but not a candidate key.

> **[Corrected]** The source says that choosing {Student, TA} as the key "would not comply with third normal form", and then that {Student, TA} could not be a candidate key. It is a candidate key, since TA determines CourseNum. Normal forms also do not depend on which candidate key is chosen as primary.

Problems with the table:

1. A TA cannot be assigned to a course before any student enrols, because Student is part of the primary key.
2. If the name of a TA changes, multiple records have to be updated.

## Decomposition

STUDENTS

| *Student | *TA |
| --- | --- |
| Jones | Clark |
| Grayson | Chen |
| Samara | Chen |
| Grayson | Powers |
| Jones | O'Shea |
| Berg | Powers |

TAs

| *TA | CourseNum |
| --- | --- |
| Clark | ENG101 |
| Chen | ENG101 |
| O'Shea | MAT350 |
| Powers | MAT350 |

> **[Corrected]** The source adds a third table, COURSES (CourseNum, Student), and marks both columns of the TAs table as its key. The third table is redundant, because joining the two tables above on TA already gives every course and student pair. The key of TAs is TA alone.

## Properties of a decomposition

**[Added]**

- **Lossless join:** joining the decomposed tables gives back exactly the original table. A split of R into R1 and R2 is lossless if the common attributes are a super key of R1 or of R2. Above, the common attribute TA is the key of TAs, so the split is lossless.
- **Dependency preservation:** every FD can be checked within a single table. Above, {CourseNum, Student} → TA spans both tables, so it is not preserved.

| | 3NF | BCNF |
| --- | --- | --- |
| Lossless decomposition always possible | Yes | Yes |
| Dependency preserving decomposition always possible | Yes | No |
| Redundancy caused by FDs | Possible | None |

## Key facts

- In BCNF, every determinant is a super key.
- Every BCNF table is in 3NF, but not the reverse.
- **[Added]** A BCNF decomposition may lose dependency preservation.

## Commonly confused

- **Tables without non-key fields:** the source says such a table is automatically in BCNF. **[Corrected]** That is true only if all the attributes together form the only candidate key. In the example above every attribute is prime, and the table is not in BCNF.

## Prerequisites

- [First, Second and Third Normal Forms](./first-second-and-third-normal-forms.md)
