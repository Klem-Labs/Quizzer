---
title: File Management Systems and Architecture
subject: os
topic: file-systems
source: operating systems.pdf
source_pages: [74]
printed_pages: ["7.75"]
status: in_review
---

# File Management Systems and Architecture

## File management systems

A file management system is a set of system software that provides services to users and applications in the use of files.

### Objectives

1. To meet the data management needs and requirements of the user, including storage of data.
2. To guarantee that the data in the file are valid.
3. To optimize performance (i.e., throughput, response time).
4. To provide input/output (I/O) support for a variety of storage device types.
5. To minimize or eliminate the potential for lost or destroyed data.
6. To provide a standardized set of I/O interface routines.
7. To provide I/O support for multiple users.

### Minimal user requirements

The minimal set of requirements from the user's point of view for an interactive, general purpose file system are as follows:

1. Ability to create, delete, read, write and modify files.
2. Controlled access to other users' files.
3. Control the type of accesses to files.
4. Restructure the user's files.
5. Able to move data between files.
6. Ability to back up and recover the user's files.
7. Able to access a file by name.

## File system architecture

![Layers from top to bottom: user program; pile, sequential, indexed sequential, indexed and hashed access methods; logical I/O; basic I/O supervisor; basic file system; disk and tape device drivers](./assets/file-system-architecture.svg)

The layers, from the bottom to the top, are:

### Device drivers

1. They are at the lowest level.
2. Communicate directly with peripheral devices.
3. Responsible for starting I/O operations on a device.
4. Process the completion of an I/O request.

### Basic file system

1. Mainly concerned with I/O.
2. Exchanges blocks of data.
3. Deals with placement of blocks.
4. Deals with buffering blocks in main memory.

### Basic I/O supervisor

1. Responsible for file I/O initiation and termination.
2. Maintains control structures.
3. Selects the device on which file I/O is to be performed.
4. Deals with scheduling access to optimize performance.
5. Part of the operating system (OS).

### Logical I/O

1. Enables users and applications to access records.
2. Provides general purpose record I/O capability.
3. Maintains basic data about files.

### Access methods

1. They reflect different file structures.
2. Provide different ways to access and process data.
3. Access methods are as follows:
   - **Sequential:** read next, write next
   - **Direct:** read block n, write block n

## File management functions

![User and program commands pass through directory management, access control and an access method to records; records are blocked into main memory buffers, then moved to secondary storage using disk scheduling, file allocation and free storage management](./assets/file-management-functions.svg)

1. User and program commands name an operation and a file.
2. Directory management locates the file, and user access control checks permission.
3. The access method turns the operation into file manipulation functions on records.
4. Records are blocked into physical blocks in main memory buffers.
5. Disk scheduling, file allocation and free storage management handle the blocks in secondary storage.

The steps up to records are file management concerns. The steps from blocking onwards are operating system concerns.

## Key facts

- Device drivers are the lowest layer and access methods are the highest layer below the user program.
- The basic file system works with blocks. Logical I/O works with records.

## Commonly confused

- **Basic file system and basic I/O supervisor:** the basic file system places and buffers blocks. The supervisor starts and ends file I/O, picks the device and schedules access.

## Prerequisites

- [File Concepts](./file-concepts.md)
