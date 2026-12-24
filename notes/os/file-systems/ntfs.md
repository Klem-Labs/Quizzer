---
title: Windows NT File System (NTFS)
subject: os
topic: file-systems
source: operating systems.pdf
source_pages: [80]
printed_pages: ["7.81"]
status: in_review
---

# Windows NT File System (NTFS)

The Windows NT file system provides a combination of reliability, compatibility and performance, which are not available in the FAT file system.

1. It will quickly perform standard file operations, such as write, read and search.
2. It also performs file-system recovery on very large hard disks.
3. Formatting a volume with NTFS results in the creation of several system files and the **master file table (MFT)**, which contains information about all the files and folders on the NTFS volume.
4. It includes security features required for high-end personal computers and file servers.
5. It supports data access control and ownership privileges.
6. Folders shared on a Windows NT computer are assigned specific permissions.
7. It allows users to assign permissions to individual files.

> **[Corrected]** The source abbreviates master file table as "MST". The correct abbreviation is MFT.

## Volume layout after formatting

| Partition boot sector | Master file table | System files | File area |
| --- | --- | --- | --- |

## Key facts

- The MFT holds information about every file and folder on the volume.
- The four regions, in order, are the partition boot sector, MFT, system files and file area.

## Commonly confused

- **NTFS and FAT:** NTFS supports recovery and permissions on individual files. FAT does not.

## Prerequisites

- [File Allocation](./file-allocation.md)
- [File Directories and File Sharing](./directories.md)
