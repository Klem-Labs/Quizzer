---
title: Protection Domains and the Access Matrix
subject: os
topic: protection-and-security
source: operating systems.pdf
source_pages: [86, 87]
printed_pages: ["7.87", "7.88"]
status: in_review
---

# Protection Domains and the Access Matrix

## System protection

**Protection** refers to a mechanism for controlling the access of programs, processes or users to the resources defined by a computer system.

### Principle of least privilege

Programs, users and even systems are given just enough privileges to perform their tasks. This is the **principle of least privilege**.

## Domain of protection

A computer system is a collection of processes and objects. The objects may be software or hardware objects. The operations that are possible may depend on the object.

A process should be allowed to access only those resources for which it has authorization. At any time, a process should be able to access only those resources that it currently requires to complete its task. This requirement is referred to as the **need-to-know principle** and is useful in limiting the amount of damage which a faulty process can cause in the system.

### Domain structure

Each domain defines a set of objects and the types of operations that may be invoked on each object.

The ability to execute an operation on an object is an **access right**. A domain is a collection of access rights, each of which is an ordered pair `<object-name, rights-set>`.

## Access matrix

1. A general model of access control for file management is an **access matrix**.
2. The basic elements of the model are:
   - **Subject:** An entity capable of accessing objects.
   - **Object:** Anything to which access is controlled.
   - **Access right:** The way in which an object is accessed by a subject.

| | File 1 | File 2 | File 3 | File 4 | Account 1 | Account 2 |
| --- | --- | --- | --- | --- | --- | --- |
| User A | Own, R, W | | Own, R, W | | Inquiry credit | |
| User B | R | Own, R, W | W | R | Inquiry debit | Inquiry credit |
| User C | R, W | R | | Own, R, W | | Inquiry debit |

### Access control lists

The access matrix may be decomposed by **columns**, yielding **access control lists**. The access control lists for the files in the above matrix are:

![For each file, a linked list of users and their rights](./assets/access-control-lists.svg)

| File | Access control list |
| --- | --- |
| File 1 | A: Own, R, W → B: R → C: R, W |
| File 2 | B: Own, R, W → C: R |
| File 3 | A: Own, R, W → B: W |
| File 4 | B: R → C: Own, R, W |

> **[Corrected]** In the figure, the second entry for File 4 is labelled B. By the access matrix, it is C.

Access control lists allow users that are not explicitly listed as having special rights to have a default set of rights.

### Capability tickets

Decomposition by **rows** yields **capability tickets**:

![For each user, a linked list of files and the user's rights to them](./assets/capability-tickets.svg)

| User | Capability tickets |
| --- | --- |
| User A | File 1: Own, R, W → File 3: Own, R, W |
| User B | File 1: R → File 2: Own, R, W → File 3: W → File 4: R |
| User C | File 1: R, W → File 2: R → File 4: Own, R, W |

These tickets would have to be held in a region of memory inaccessible to users.

## Key facts

- Columns of the access matrix give access control lists. Rows give capability tickets.
- A domain is a set of `<object-name, rights-set>` pairs.
- Tickets must be protected so that users cannot forge or change them.

## Commonly confused

- **Access control list and capability ticket:** a list is kept per object and shows who can access it. Tickets are kept per user and show what that user can access.
- **Protection and security:** protection controls access within the system. Security also defends the system against attack.

## Prerequisites

- [File Directories and File Sharing](../file-systems/directories.md)
