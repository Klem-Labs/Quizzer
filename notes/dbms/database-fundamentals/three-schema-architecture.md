---
title: Three-schema Architecture
subject: dbms
topic: database-fundamentals
source: dbms notes.pdf
source_pages: [3]
printed_pages: ["4.4"]
status: in_review
---

# Three-schema Architecture

The goal of the three-schema architecture is to separate the user applications and the physical database.

## Levels of abstraction

![Views 1 to 3 map to the conceptual schema, which maps to the physical schema, which maps to the stored database](./assets/three-schema-architecture.svg)

1. The **external or view level** includes a number of external schemas or user views. Each external schema describes the part of the database that a particular user group is interested in and hides the rest of the database.
2. The **conceptual level** has a conceptual schema, which describes the structure of the whole database for a community of users. It hides the details of physical storage structures and concentrates on describing entities, data types, relationships, user operations and constraints.
3. The **internal level** has an internal schema, which describes the physical storage structures of the database. It describes the complete details of data storage and access paths. The figure labels it "Physical schema".

## Data independence

> **[Added]** The source does not cover data independence, but it is the main benefit of the three levels.

- **[Added] Logical data independence:** the conceptual schema can change without changing external schemas or application programs.
- **[Added] Physical data independence:** the internal schema can change without changing the conceptual schema. It is easier to achieve than logical data independence.

## Key facts

- There can be many external schemas, but one conceptual and one internal schema.
- Access paths are described at the internal level.

## Commonly confused

- **Conceptual and internal level:** the conceptual level says what is stored and how it is related. The internal level says how it is stored.

## Prerequisites

- [Database Concepts](./database-concepts.md)
