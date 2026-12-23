---
title: File Concepts
subject: os
topic: file-systems
source: operating systems.pdf
source_pages: [73, 78]
printed_pages: ["7.74", "7.79"]
status: in_review
---

# File Concepts

## File system

The file system consists of two distinct parts:

1. Collection of files
2. Directory structure

## File

A **file** is a named collection of related information that is recorded on secondary storage. Files must have:

1. Long-term existence
2. Sharability between processes
3. Structure

### File attributes

Typical file attributes are:

1. Name
2. Identifier
3. Type
4. Location
5. Size
6. Protection
7. Time, date and user identification

### File operations

The operations that are applied on files are:

1. Creation
2. Deletion
3. Closing
4. Reading
5. Writing

> **[Added]** Opening a file is also a basic operation. A file is normally opened before it is read or written.

### File types

A common technique for implementing file types is to include the type as part of the file name. The name is split into two parts: a name and an extension, usually separated by a period character.

| Type | Extensions |
| --- | --- |
| Executable | exe, com, bin |
| Object | obj, o |
| Source code | c, cc, java |
| Batch | bat, sh |
| Text | txt, doc |
| Word processor | wp, text, doc |
| Library | lib |
| Print or view | ps, pdf, jpg |
| Archive | zip, tar |
| Multimedia | mpeg, mov, rm |

## File structure

The four common terms of file systems are:

1. **Field**
   - Basic element of data
   - Contains a single value
   - Has a particular length and data type
2. **Record**
   - It is a collection of related fields
   - It is treated as a unit
3. **File**
   - It is a collection of similar records
   - Treated as a single entity
   - Has a file name
   - Access to the file may be restricted or unrestricted
4. **Database**
   - Collection of related data
   - Relationships exist among elements

## Locating a record in a file

With fixed-size records, the position of a record can be calculated directly.

**Example 1:** A direct access file has fixed-size 50-byte records. Assuming the first record is record 1, the first byte of record 10 will be at what logical location?

- Bytes up to the end of record 10 = 50 × 10 = 500
- Start of record 10 = 500 – 50 = 450 bytes after the start of the file
- Logical location = 450 + 1 = **451**

**Example 2:** A sequential access file has fixed-size 32-byte records. Assuming that the first record is record 0, the first byte of record 20 will be at what location?

- Logical location = 32 × 20 = **640**

> **[Added]** The examples number bytes differently. Example 1 counts the first byte of the file as location 1, while Example 2 counts it as location 0. With bytes numbered from 0, the answer to Example 1 is 450. In a question, check how both records and bytes are numbered.
>
> **[Corrected]** In Example 1 the source labels 500 as "Total records". It is a number of bytes.

## Key facts

- Order from smallest to largest: field, record, file, database.
- The extension is part of the file name and indicates the file type.
- With records of size $R$ numbered from 0, record $k$ starts $k \times R$ bytes into the file.

## Commonly confused

- **Record and block:** a record is a logical unit used by a program. A block is the unit of transfer to and from the disk.

## Prerequisites

None.
