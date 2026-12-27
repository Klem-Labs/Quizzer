---
title: UNIX I-Nodes
subject: os
topic: file-systems
source: operating systems.pdf
source_pages: [78, 79, 80]
printed_pages: ["7.79", "7.80", "7.81"]
status: in_review
---

# UNIX I-Nodes

## I-nodes (index nodes)

UNIX files are administered by the OS by means of i-nodes. An **i-node** (index node) is a control structure that contains the key information needed by the OS for a particular file.

The attributes of the file as well as its permissions and other control information are stored in the i-node. The exact i-node structure varies from one UNIX implementation to another.

## FreeBSD i-node structure

![A FreeBSD i-node holds file attributes, direct pointers to data blocks, and single, double and triple indirect pointers that lead to data through one, two and three levels of pointer blocks](./assets/freebsd-inode.svg)

The i-node fields in the figure are: mode, owners (2), timestamps (4), size, direct addresses, single indirect, double indirect, triple indirect, block count, reference count, flags (2), generation number, block size, extended attribute size and extended attribute blocks.

> **[Corrected]** The figure labels the direct addresses 0 to 12, which would be 13. There are 12, numbered 0 to 11.

## File allocation

1. It is done on a block basis.
2. Allocation is dynamic.
3. The blocks of a file on disk are not necessarily contiguous.
4. An indexed method is used to keep track of each file. The i-node includes a number of direct pointers and three indirect pointers.
5. The FreeBSD i-node includes 120 bytes of address information that is organized as fifteen 64-bit addresses.
6. The first 12 addresses point to the first 12 data blocks of the file.
7. If the file requires more than 12 data blocks, one or more levels of indirection are used as follows:
   - The thirteenth address in the i-node points to a block on disk that contains the next portion of the index. This is referred to as the **single indirect block**.
   - If the file contains more blocks, the fourteenth address in the i-node points to a **double indirect block**. This block contains the addresses of single indirect blocks, each of which contains pointers to file blocks.
   - If the file contains still more blocks, the fifteenth address in the i-node points to a **triple indirect block** that is a third level of indexing. This block points to additional double indirect blocks.

## Maximum file size

The capacity of a FreeBSD file with 4 kB block size is shown below:

| Level | Number of blocks | Number of bytes |
| --- | --- | --- |
| Direct | 12 | 48 K |
| Single indirect | 512 | 2 M |
| Double indirect | 512 × 512 = 256 K | 1 G |
| Triple indirect | 512 × 256 K = 128 M | 512 G |

The total number of data blocks in a file depends on the capacity of the fixed-size blocks in the system. In FreeBSD, the minimum block size is 4 kB, and each block can hold a total of 512 block addresses. Thus, the maximum size of a file with this block size is over 500 GB.

> **[Added]** Each address is 64 bits = 8 bytes, so a 4 kB block holds 4096 / 8 = 512 addresses. In general, with $d$ direct pointers and $k$ addresses per block:
>
> $$\text{Maximum file size} = (d + k + k^2 + k^3) \times \text{block size}$$

### Worked example: 4 KB block with 4-byte (32-bit) pointers

> **[Added]** Placement OAs commonly use 32-bit (4-byte) block pointers with a 4 KB ($4096$-byte) block size and 12 direct pointers ($d = 12$). Here, pointers per block $k = 4096 / 4 = 1024 = 2^{10}$.

| Level | Number of data blocks | Size | Exact bytes |
| --- | --- | --- | --- |
| Direct | $12$ | 48 KB | 49,152 |
| Single indirect | $1024$ | 4 MB | 4,194,304 |
| Double indirect | $1024^2 = 1{,}048{,}576$ | 4 GB | 4,294,967,296 |
| Triple indirect | $1024^3 = 1{,}073{,}741{,}824$ | 4 TB | 4,398,046,511,104 |
| **Total** | **$1{,}074{,}791{,}436$** | **≈ 4.00 TB** (4,100.004 GB) | **4,402,345,721,856** |

## Key facts

- The i-node has 12 direct, 1 single indirect, 1 double indirect and 1 triple indirect address.
- Addresses per block = block size ÷ address size.
- Small files are reached through direct pointers only, so they are fast to access.

## Commonly confused

- **[Added] I-node and file name:** the i-node does not store the file name. The directory entry stores the name and the i-node number.
- **[Added] Block accesses:** if the i-node is already in memory, a direct block needs 1 disk access, single indirect 2, double indirect 3 and triple indirect 4.

## Prerequisites

- [File Allocation](./file-allocation.md)
