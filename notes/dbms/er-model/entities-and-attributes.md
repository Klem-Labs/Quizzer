---
title: Entities and Attributes
subject: dbms
topic: er-model
source: dbms notes.pdf
source_pages: [3, 4, 5]
printed_pages: ["4.4", "4.5", "4.6"]
status: in_review
---

# Entities and Attributes

The **entity relationship (ER) model** is a popular high-level conceptual data model. It and its variations are used for the conceptual design of database applications, and many database design tools employ its concepts. It describes data as entities, relationships and attributes.

## Entity

The basic object that the ER model represents is an **entity**. It is a "thing" in the real world with an independent existence, distinguishable from other objects. In general, there is no presumption that an entity is animate.

1. An object with a physical existence, for example a particular person, car, house or employee.
2. An object with a conceptual existence, for example a company, a job or a university course.

Each entity has **attributes**, the particular properties that describe it. For example, an employee entity can be described by the employee's name, age, address, salary and job.

## Entity set

An **entity set** is a set of entities of the same type that share the same properties. Examples are all persons, or all companies.

**Customer entity set**

| Customer-id | Cust-name | Cust-street | City |
| --- | --- | --- | --- |
| C-143 | John | MG Road | Sec.bad |
| C-174 | Mary | SP Road | Hyd.bad |
| C-183 | Tony | KD Road | Sec.bad |
| C-192 | Satya | SG Road | Eluru |

**Loan entity set**

| Loan-no | Amount |
| --- | --- |
| L-30 | $3000 |
| L-31 | $4000 |
| L-32 | $3500 |
| L-33 | $4500 |
| L-34 | $5000 |

## Types of attributes

### Simple and composite

**Composite attributes** can be divided into smaller subparts, which represent more basic attributes with their own meaning. Attributes that are not divisible are called **simple** or **atomic** attributes.

**Example:** Address can be broken down into street address, city, state and zip. Street address is itself composite.

![Address divides into street address, city, state and zip, and street address divides into number, street and house number](./assets/composite-attribute.svg)

### Single-valued and multivalued

- A **single-valued attribute** has a single value for a particular entity. Example: age.
- A **multivalued attribute** can have a set of values for the same entity. Example: the college degrees of a person.

![Name divides into first name, middle name and last name](./assets/name-attribute.svg)

> **[Corrected]** The source gives Name, shown above, as an example of a multivalued attribute. Name is composite: it has parts, but a person has one name.

### Stored and derived

Two or more attribute values may be related. Age can be derived from a person's date of birth, so age is a **derived attribute** and DOB is a **stored attribute**.

### Complex attributes

Composite and multivalued attributes can be nested in an arbitrary way. Such attributes are called **complex attributes**. Components of a composite attribute are grouped between parentheses `()` and separated by commas. Multivalued attributes are shown between braces `{}`.

**Example:** A person can have more than one residence, and each residence can have multiple phones:

```text
{AddressPhone(
  {Phone(AreaCode, PhoneNumber)},
  Address(StreetAddress(StreetNumber, StreetName, ApartmentNumber), City, State, Zip)
)}
```

### Domain

The **domain** (value set) of an attribute is the set of permitted values for it. For example, a person's age must be in the domain {0–130}.

## Entity types and entity sets

An **entity type** defines a collection of entities that have the same attributes. It is described by its name and attributes. The collection of all entities of a particular entity type in the database at any point in time is called an **entity set**, or the extension of the type.

| Entity type | STUDENT | EMPLOYEE |
| --- | --- | --- |
| Attributes | R.No, Name, Grade | Name, Salary, Age |
| Entity set (extension) | s1 (86, Arun, A) | e1 (Kamal, 20K, 42) |
| | s2 (87, Pavan, B) | e2 (Bharat, 25K, 41) |
| | s3 (89, Karan, A) | e3 (Bhanu, 26K, 41) |

## Key facts

- An entity may have a physical or a conceptual existence.
- Composite means divisible into parts. Multivalued means several values for one entity.
- Complex attributes nest composite `()` and multivalued `{}` attributes.

## Commonly confused

- **Composite and multivalued:** one address with four parts is composite. Three phone numbers are multivalued.
- **Entity type and entity set:** the type is the description, the set is the current collection of entities.

## Prerequisites

- [Database Concepts](../database-fundamentals/database-concepts.md)
