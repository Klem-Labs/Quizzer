---
title: OS Control Structures
subject: os
topic: os-fundamentals
source: operating systems.pdf
source_pages: [6]
printed_pages: ["7.7"]
status: in_review
---

# OS Control Structures

If the OS is to manage processes and resources, it must have information about the current status of each process and resource. The OS constructs and maintains tables of information about each entity that it is managing.

![Memory, devices, files and processes each point to their own table; each entry in the primary process table points to a process image](./assets/os-control-tables.svg)

## Tables maintained by the OS

1. **Memory tables:** These tables are used to keep track of both main and secondary memory.
2. **I/O tables:** These are used by the OS to manage the I/O devices and channels of the computer system.
3. **File tables:** These tables provide information about the existence of files, their location on secondary memory, their current status and other attributes.
4. **Process tables:** An OS must maintain process tables to manage processes. There is a primary process table with one entry for each process. Each entry contains, at least, a pointer to a process image.

## Key facts

- The four kinds of OS control tables are memory, I/O, file and process tables.
- Memory tables cover both main and secondary memory.
- Each primary process table entry points to a process image.

## Commonly confused

- **[Added] Process table and process control block:** the process table has one entry per process and is used to find it. The process control block holds that process's detailed attributes.

## Prerequisites

- [Operating System Roles and Services](./os-roles-and-services.md)
