---
title: Storage Hierarchy and Disks
subject: dbms
topic: file-organization
source: dbms notes.pdf
source_pages: [81, 82]
printed_pages: ["4.82", "4.83"]
status: in_review
---

# Storage Hierarchy and Disks

Databases are stored on magnetic disks as files of records.

## Storage categories

| | Primary storage | Secondary storage |
| --- | --- | --- |
| Media | Main memory, cache memory | Magnetic disks, optical disks, tapes |
| CPU access | Operated on directly by the CPU | Must first be copied into primary storage |
| Speed | Fast | Slower |
| Capacity | Limited | Larger |
| Cost | **[Added]** Higher per byte | Lower |

## Memory hierarchy

1. **Cache memory** is a static RAM.
2. **Main memory** is DRAM (dynamic RAM), which provides the main work area for the CPU for keeping programs and data.
3. **Flash memory** is non-volatile, high-density and high-performance memory based on EEPROM technology. Its advantage is fast access speed. Its disadvantage is that an entire block must be erased and written over at a time.
4. **Magnetic disks** hold large permanent databases.
5. **CD-ROM and tapes** provide mass storage. Tapes are used for archiving and backup.

## Magnetic disks

- The **capacity** of a disk is the number of bytes it can store.
- A disk is **single sided** if it stores information on only one of its surfaces, and **double sided** if both surfaces are used.
- Disks are assembled into a **disk pack** to increase storage capacity.
- Information is stored on a surface in concentric circles called **tracks**.
- The tracks with the same diameter on the various surfaces form a **cylinder**.
- A track is divided into smaller **blocks** or **sectors**. The division into equal-sized disk blocks (pages) is set by the operating system during disk formatting.
- Blocks are separated by fixed-size **inter-block gaps**, which include specially coded control information written during disk initialization. It is used to determine which block follows each gap.

> **[Added]** Sectors are the physical divisions fixed by the hardware. A block is made of one or more sectors.

Transfer of data between main memory and disk takes place in units of disk blocks. The hardware address of a block is the combination of a cylinder number, track number and block number.

## Time to access a block

The **disk read/write head** reads or writes a block. It is part of the **disk drive**, which also includes a motor that rotates the disks.

| Component | Meaning |
| --- | --- |
| Seek time | Time to position the head on the correct track |
| Rotational delay (latency) | Time for the beginning of the desired block to rotate into position under the head. It depends on the RPM of the disk. |
| Block transfer time | Time to transfer the data |

$$\text{Total time} = \text{seek time} + \text{rotational delay} + \text{block transfer time}$$

The seek time and rotational delay are usually much larger than the block transfer time. **[Added]** This is why database algorithms are compared by the number of block accesses.

> **[Added]** Average rotational delay is the time of half a revolution, $\frac{1}{2} \times \frac{60}{\text{RPM}}$ seconds. At 7200 RPM it is about 4.17 ms.

## Key facts

- The block is the unit of transfer between disk and memory.
- Seek time and rotational delay dominate the cost of a random access.

## Commonly confused

- **Track and cylinder:** a track is one circle on one surface. A cylinder is the set of tracks of the same diameter on all surfaces.

## Prerequisites

- [Database Concepts](../database-fundamentals/database-concepts.md)
