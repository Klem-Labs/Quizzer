---
title: First, Second and Third Normal Forms
subject: dbms
topic: normalization
source: dbms notes.pdf
source_pages: [48, 49, 50, 51, 52, 53, 54]
printed_pages: ["4.49", "4.50", "4.51", "4.52", "4.53", "4.54", "4.55"]
status: in_review
---

# First, Second and Third Normal Forms

## First normal form (1NF)

A table is in **1NF** if there are no repeating groups. A **repeating group** is a set of logically related fields or values that occur multiple times in one record. Each field should hold the smallest meaningful value, and there should not be multiple values in a single field.

### Example: books

The [unnormalized book table](./normalization-and-anomalies.md#an-unnormalized-table) violates 1NF in two ways:

1. It has more than one author field.
2. The subject field contains more than one value, so it would be difficult to search for all books on a given subject.

Repeating a whole row for each author would remove these violations, but there would be two rows for a single book, which violates 2NF. A better solution is to separate the data into tables:

**Subject**

| Subject-ID | Subject |
| --- | --- |
| 1 | MySQL |
| 2 | Computers |

**Author**

| Author-ID | Last name | First name |
| --- | --- | --- |
| 1 | Silberschatz | Abraham |
| 2 | Korth | Henry |

**Book**

| ISBN | Title | Pages | Publisher |
| --- | --- | --- | --- |
| 0072958863 | Database system concepts | 1160 | McGraw-Hill |
| 0471694665 | OS concepts | 990 | McGraw-Hill |

Each table has a primary key, used for joining tables when querying the data.

> **[Added]** Books and authors are many-to-many, and so are books and subjects. Two more tables are needed to link them: Book_Author (ISBN, Author-ID) and Book_Subject (ISBN, Subject-ID).

### Example: employees and projects

**Multiple values in one field:**

| Employee ID | Name | Project | Time |
| --- | --- | --- | --- |
| EN1-26 | Sean O'Brien | 30-452-T3, 30-457-T3, 32-244-T3 | 0.25, 0.40, 0.30 |
| EN1-33 | Amy Guya | 30-452-T3, 30-328-TC, 32-244-T3 | 0.05, 0.35, 0.60 |
| EN1-35 | Steven Baranco | 30-452-T3, 31-238-TC | 0.15, 0.80 |
| EN1-36 | Elizabeth Roslyn | 35-152-TC | 0.90 |
| EN1-38 | Carol Schaaf | 36-272-TC | 0.75 |
| EN1-40 | Alexandra Wing | 31-238-TC, 31-241-TC | 0.20, 0.70 |

> **[Corrected]** The source prints Amy Guya's second project as 30-382-TC here and as 30-328-TC in the 1NF table. This note uses 30-328-TC in both.

There is no way to sort by last name, or to know which allocation of time belongs to which project.

**Repeating columns** (Emp ID, Last Name, First Name, Project1, Time1, Project2, Time2, Project3, Time3) do not solve the problem. An employee assigned to a fourth project would need two new fields, and it would be difficult to total the time devoted to a project.

**In 1NF**, similar data is in the same column with a single value in each row. `*` marks the primary key.

EMPLOYEES

| *EmployeeID | Last Name | First Name |
| --- | --- | --- |
| EN1-26 | O'Brien | Sean |
| EN1-33 | Guya | Amy |
| EN1-35 | Baranco | Steven |
| EN1-36 | Roslyn | Elizabeth |
| EN1-38 | Schaaf | Carol |
| EN1-40 | Wing | Alexandra |

PROJECTS_EMPLOYEES_TIME

| *Project Num | *EmployeeID | Time |
| --- | --- | --- |
| 30-328-TC | EN1-33 | 0.35 |
| 30-452-T3 | EN1-26 | 0.25 |
| 30-452-T3 | EN1-33 | 0.05 |
| 30-452-T3 | EN1-35 | 0.15 |
| 30-457-T3 | EN1-26 | 0.40 |
| 31-238-TC | EN1-35 | 0.80 |
| 31-238-TC | EN1-40 | 0.20 |
| 31-241-TC | EN1-40 | 0.70 |
| 32-244-T3 | EN1-26 | 0.30 |
| 32-244-T3 | EN1-33 | 0.60 |
| 35-152-TC | EN1-36 | 0.90 |
| 36-272-TC | EN1-38 | 0.75 |

> **[Corrected]** The source leaves out the row (32-244-T3, EN1-26, 0.30).

Assigning an employee to an additional project now only means adding a record.

## Second normal form (2NF)

A table is in **2NF** if it is in 1NF and each non-key field is functionally dependent on the entire primary key.

> **[Added]** A dependency on only part of a candidate key is a **partial dependency**. It is possible only when the key is composite, so a 1NF table whose candidate keys are all single attributes is automatically in 2NF.

Look for values that occur multiple times in a non-key field. In a well-designed database, the only data that is duplicated is in key fields used to connect tables.

**A table with a multifield primary key and repeating data in non-key fields:**

| *EmployeeID | Last Name | First Name | *Project Number | Project Title |
| --- | --- | --- | --- | --- |
| EN1-26 | O'Brien | Sean | 30-452-T3 | STAR manual |
| EN1-26 | O'Brien | Sean | 30-457-T3 | ISO procedures |
| EN1-26 | O'Brien | Sean | 31-124-T3 | Employee handbook |
| EN1-33 | Guya | Amy | 30-452-T3 | STAR manual |
| EN1-33 | Guya | Amy | 30-482-TC | Web site |
| EN1-33 | Guya | Amy | 31-241-TC | New catalog |
| EN1-35 | Baranco | Steven | 30-452-T3 | STAR manual |
| EN1-35 | Baranco | Steven | 31-238-TC | STAR prototype |
| EN1-36 | Roslyn | Elizabeth | 35-152-TC | STAR pricing |
| EN1-38 | Schaaf | Carol | 36-272-TC | Order system |
| EN1-40 | Wing | Alexandra | 31-238-TC | STAR prototype |
| EN1-40 | Wing | Alexandra | 31-241-TC | New catalog |

The primary key is (EmployeeID, Project Number), because neither field alone is unique. The non-key fields depend on only part of it:

- EmployeeID → Last Name, First Name
- Project Number → Project Title

Problems:

1. If a project title changes, it has to be edited in several records.
2. A new project cannot be added before an employee is assigned, because EmployeeID is part of the primary key and cannot be null.
3. If a project ends and its records are deleted, an employee assigned only to that project is deleted too.

**In 2NF**, the table is broken into smaller tables:

EMPLOYEES (*EmployeeID, Last Name, First Name), as in the 1NF example, and:

EMPLOYEES_PROJECTS

| *EmployeeID | *Project Num |
| --- | --- |
| EN1-26 | 30-452-T3 |
| EN1-26 | 30-457-T3 |
| EN1-26 | 31-124-T3 |
| EN1-33 | 30-452-T3 |
| EN1-33 | 30-482-TC |
| EN1-33 | 31-241-TC |
| EN1-35 | 30-452-T3 |
| EN1-35 | 31-238-TC |
| EN1-36 | 35-152-TC |
| EN1-38 | 36-272-TC |
| EN1-40 | 31-238-TC |
| EN1-40 | 31-241-TC |

PROJECTS

| *Project Num | Project Title |
| --- | --- |
| 30-452-T3 | STAR manual |
| 30-457-T3 | ISO procedures |
| 30-482-TC | Web site |
| 31-124-T3 | Employee handbook |
| 31-238-TC | STAR prototype |
| 31-241-TC | New catalog |
| 35-152-TC | STAR pricing |
| 36-272-TC | Order system |

> **[Corrected]** The source's EMPLOYEES_PROJECTS table gives EN1-33 the projects 30-328-TC and 32-244-T3, and its PROJECTS table numbers New catalog 31-238-TC. Both disagree with the table being decomposed, so its values are used here.

## Third normal form (3NF)

A table is in **3NF** if it is in 2NF and there are no transitive dependencies.

A **transitive dependency** is a functional dependency in which the value in a non-key field is determined by the value in another non-key field, and that field is not a candidate key.

**A table with a single-field primary key and repeating values in non-key fields:**

| *Project Num | Project Title | Project Mgr | Phone |
| --- | --- | --- | --- |
| 30-452-T3 | STAR manual | Garrison | 2756 |
| 30-457-T3 | ISO procedures | Jacanda | 2954 |
| 30-482-TC | Web site | Friedman | 2846 |
| 31-124-T3 | Employee handbook | Jones | 3102 |
| 31-238-TC | STAR prototype | Garrison | 2756 |
| 31-241-TC | New catalog | Jones | 3102 |
| 35-152-TC | STAR pricing | Vance | 3022 |
| 36-272-TC | Order system | Jacanda | 2954 |

The phone number is repeated each time a manager's name is repeated:

Project Num → Project Mgr → Phone

Project Mgr is not a candidate key, because the same person manages more than one project.

**In 3NF**, the field with repeating data is moved to a separate table:

PROJECTS

| *Project Num | Project Title | Project Mgr |
| --- | --- | --- |
| 30-452-T3 | STAR manual | Garrison |
| 30-457-T3 | ISO procedures | Jacanda |
| 30-482-TC | Web site | Friedman |
| 31-124-T3 | Employee handbook | Jones |
| 31-238-TC | STAR prototype | Garrison |
| 31-241-TC | New catalog | Jones |
| 35-152-TC | STAR pricing | Vance |
| 36-272-TC | Order system | Jacanda |

MANAGERS

| *Project Mgr | Phone |
| --- | --- |
| Friedman | 2846 |
| Garrison | 2756 |
| Jacanda | 2954 |
| Jones | 3102 |
| Vance | 3022 |

In most cases, 3NF should be sufficient to ensure that a database is properly normalized.

## General definitions

**[Added]** A **prime attribute** is an attribute that is part of some candidate key. With several candidate keys, use these definitions:

- **2NF:** no non-prime attribute is partially dependent on any candidate key.
- **3NF:** for every non-trivial FD X → A, either X is a super key or A is a prime attribute.

## Key facts

- 1NF: atomic values, no repeating groups.
- 2NF: no partial dependencies.
- 3NF: no transitive dependencies.
- **[Added]** A table with only two attributes is always in BCNF, and so in 3NF.

## Commonly confused

- **Partial and transitive dependency:** in a partial dependency, the determinant is part of the key. In a transitive dependency, it is a non-key field.

## Prerequisites

- [Normalization and Anomalies](./normalization-and-anomalies.md)
- [Functional Dependencies](./functional-dependencies.md)
