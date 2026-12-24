---
title: Disk Performance Parameters
subject: os
topic: io-and-disk-scheduling
source: operating systems.pdf
source_pages: [81, 82, 84]
printed_pages: ["7.82", "7.83", "7.85"]
status: in_review
---

# Disk Performance Parameters

## Seek time

**Seek time** is the time required to move the disk arm to the required track. It consists of:

1. Initial start-up time
2. The time taken to traverse the tracks that have to be crossed once the access arm is up to speed

$$T_s = m \times n + S$$

where

- $T_s$ = estimated seek time
- $n$ = number of tracks traversed
- $m$ = constant that depends on the disk drive
- $S$ = start-up time

## Rotational delay

**Rotational delay** is the time required for the desired sector to reach the read/write head. Rotational speed ranges from 5400 to 10,000 rpm.

1. Floppy disks typically rotate between 300 and 600 rpm.
2. For 10,000 rpm, the average rotational delay will be 3 ms.

> **[Corrected]** The source prints "1,00,000 rpm" in point 2. At 10,000 rpm, one revolution takes 60 / 10,000 s = 6 ms, and the average delay is half of that, 3 ms.

## Transfer time

The transfer time to or from the disk depends on the rotation speed of the disk.

$$T = \frac{b}{rN}$$

where

- $T$ = transfer time
- $b$ = number of bytes to be transferred
- $N$ = number of bytes on a track
- $r$ = rotation speed in revolutions/second

## Total average access time

$$T_a = T_s + \frac{1}{2r} + \frac{b}{rN}$$

where $T_s$ is the average seek time and $\frac{1}{2r}$ is the average rotational delay.

**[Added] Example:** Average seek time 4 ms, 7500 rpm, 500 sectors of 512 bytes per track. For one sector:

- $r$ = 7500 / 60 = 125 revolutions/second, so one revolution takes 8 ms
- Average rotational delay = 4 ms
- Transfer time = 8 / 500 = 0.016 ms
- $T_a$ = 4 + 4 + 0.016 = 8.016 ms

## Factors that determine access speed

The factors that determine the access speed are:

- Rotational speed, which is measured in revolutions per minute
- Seek time
- The time taken to read or write the particular sector of the disk

The other factors are sequential read, sequential write, random read and random write. These vary enormously, but for spinning disks one can expect 25 Mbps to 150 Mbps for sequential read and write, and about 3 Mbps to 50 Mbps for random read and write.

> **[Added]** These figures suit megabytes per second (MB/s) better than megabits. They are rough and depend on the disk.

## Disk bandwidth

**Bandwidth** is the total number of bytes transferred divided by the total time between the first request for service and completion of the last transfer.

## Key facts

- Access time = seek time + rotational delay + transfer time.
- Average rotational delay = half of one revolution.
- Convert rpm to revolutions per second before using $r$ in the formulas.

## Commonly confused

- **Seek time and rotational delay:** seek time moves the arm to the track. Rotational delay waits for the sector to come under the head.

## Prerequisites

- [I/O System Structure](./io-system-structure.md)
