---
title: File Directories and File Sharing
subject: os
topic: file-systems
source: operating systems.pdf
source_pages: [76]
printed_pages: ["7.77"]
status: in_review
---

# File Directories and File Sharing

A **file directory** describes a collection of files.

## Contents

1. Contains information about files, such as attributes, location and ownership.
2. Is itself a file owned by the OS.
3. Provides a mapping between file names and the files themselves.

## Directory structures

### Simple (single-level) directory

1. It consists of a list of entries, one for each file.
2. It is a sequential file with the name of the file serving as the key.
3. Provides no help in organizing the files.
4. Not scalable (the same name cannot be used for two different files).
5. As the directory grows in size, searching is too time-consuming.

### Two-level directory

1. Contains one directory for each user and a master directory.
2. The master directory contains an entry for each user.
3. The user directory is a simple list of files for that user.
4. The file naming conflict between users is solved.

### Hierarchical or tree-structured directory

1. Contains a master directory with user directories underneath it.
2. Each user directory may have subdirectories and files as entries.

![A master directory branches to subdirectories, which contain further subdirectories and files](./assets/tree-structured-directory.svg)

3. Files can be located by following a path from the root, or master directory, down various branches. This is called the **pathname** of the file.
4. The current directory is called the **working directory**.
5. Files are referenced relative to the working directory.

| Structure | Same name for two users' files | Same name for one user's files | Grouping of files |
| --- | --- | --- | --- |
| Single-level | No | No | No |
| Two-level | Yes | No | By user only |
| Tree-structured | Yes | Yes, in different directories | Yes |

## Naming

The use of a tree-structured directory minimizes the difficulty in assigning unique names. Any file in the system can be located by following a path from the root or master directory down various branches until the file is reached.

**Path name:** The series of directory names, culminating in the file name itself, constitutes a path name for the file.

**Example:** `Time/Gate/Exam/OS`

The slash is used to delimit names in the sequence. The name of the master directory is implicit, because all paths start at that directory. Files can also be referenced from the working directory.

## File sharing

It has two issues:

1. Access rights
2. Management of simultaneous access

### Access rights

Users or groups of users are granted certain access rights to a file. A wide range of access rights has been used:

| Access right | **[Added]** Meaning |
| --- | --- |
| None | The user may not even know that the file exists |
| Knowledge | The user knows that the file exists and who owns it |
| Execution | The user can run the program but cannot copy it |
| Reading | The user can read and copy the file |
| Appending | The user can add data but not change existing contents |
| Updating | The user can change, delete and add data |
| Changing protection | The user can change the rights given to others |
| Deletion | The user can delete the file |

These access rights can be granted to specific users, user groups or all users.

### Simultaneous access

> **[Added]** When several users may update a file, the OS can let a user lock the whole file or only the records being updated. This is a readers-writers problem, and deadlock must also be considered.

## Key facts

- A directory is itself a file.
- A two-level directory solves name conflicts between users, not within one user's files.
- An absolute path starts at the root. A relative path starts at the working directory.

## Commonly confused

- **Appending and updating:** appending only adds data at the end. Updating can change what is already there.

## Prerequisites

- [File Concepts](./file-concepts.md)
