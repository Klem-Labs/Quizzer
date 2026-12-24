---
title: Database Concepts
subject: dbms
topic: database-fundamentals
source: dbms notes.pdf
source_pages: [2]
printed_pages: ["4.3"]
status: in_review
---

# Database Concepts

## Database

A **database** is a collection of related data. By data, we mean facts that can be recorded and that have implicit meaning.

**Example:** The names, telephone numbers and addresses of people, recorded in an indexed address book or stored as an Excel file on a hard drive. This is a collection of related data with an implicit meaning, so it is a database.

## Database management system

A **database management system (DBMS)** is a collection of programs that enables users to create and maintain a database. It is a general-purpose software system that facilitates:

1. **Defining** the database: specifying the data types, structures and constraints for the data to be stored.
2. **Constructing** the database: storing the data itself on some storage medium controlled by the DBMS.
3. **Manipulating** the database: querying it to retrieve specific data, and updating it to reflect changes.
4. **Sharing** the database: allowing multiple users and programs to access it concurrently.

A fundamental characteristic of the database approach is that it provides some level of **data abstraction** by hiding details of data storage that are not needed by users.

## Data model

A **data model** is a collection of concepts that can be used to describe the structure of a database. It provides the necessary means to achieve abstraction.

## Schema and state

It is important to distinguish between the description of the database and the database itself.

| | Database schema | Database state |
| --- | --- | --- |
| Meaning | The description of the database | The data in the database at a particular moment |
| Other names | Intension | Snapshot, current set of occurrences or instances, extension of the schema |
| Set when | Specified during database design | Empty when the schema is defined, initial when first loaded with data |
| Changes | Not expected to change frequently | Changes with every insertion, deletion or update |

**Example:** The student database changes state every time we add a student or enter a new grade.

The DBMS stores the description of the schema constructs and constraints, called the **metadata**, in the **DBMS catalog**, so that DBMS software can refer to the schema whenever it needs to.

## Key facts

- A database is related data. A DBMS is the software that manages it.
- Defining a new database gives the DBMS only the schema. The state at that point is empty.
- Schema is the intension, state is the extension. Metadata is kept in the catalog.

## Commonly confused

- **Schema and state:** adding a row changes the state, not the schema.
- **Defining and constructing:** defining specifies structure, constructing stores the data.

## Prerequisites

None.
