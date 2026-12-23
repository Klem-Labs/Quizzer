---
title: Disk Scheduling Algorithms
subject: os
topic: io-and-disk-scheduling
source: operating systems.pdf
source_pages: [82, 83, 84]
printed_pages: ["7.83", "7.84", "7.85"]
status: in_review
---

# Disk Scheduling Algorithms

Disk scheduling aims for high disk bandwidth and fast access time. All examples below use the same request queue:

- Requests: 87, 170, 40, 150, 36, 72, 66, 15
- Head initially at cylinder 60, moving outwards (towards higher numbers)
- Cylinders in the figures run from 0 to 180

## FCFS (first come first served)

The disk controller processes the I/O requests in the order in which they arrive, thereby moving backwards and forwards across the surface of the disk to get the next requested location each time.

![Head path 60, 87, 170, 40, 150, 36, 72, 66, 15](./assets/fcfs.svg)

Total head movement = (87 – 60) + (170 – 87) + (170 – 40) + (150 – 40) + (150 – 36) + (72 – 36) + (72 – 66) + (66 – 15)
= 27 + 83 + 130 + 110 + 114 + 36 + 6 + 51 = **557 cylinders**

Average head movement = 557 / 8 = **69.6 cylinders**

**Advantage:** Improved response time, as a request gets a response in a fair amount of time.

**Disadvantages:**

1. Involves a lot of random head movements and disk rotations.
2. Throughput is not efficient.
3. Used in small systems only, where I/O efficiency is not very important.

## SSTF (shortest seek time first)

When a disk operation finishes, choose the request that is closest to the current head position, that is, the request that has the minimum seek time from the current head position.

The closest request to 60 is 66, then 72, then 87, and so on.

![Head path 60, 66, 72, 87, 40, 36, 15, 150, 170](./assets/sstf.svg)

Total head movement = (66 – 60) + (72 – 66) + (87 – 72) + (87 – 40) + (40 – 36) + (36 – 15) + (150 – 15) + (170 – 150)
= 6 + 6 + 15 + 47 + 4 + 21 + 135 + 20 = **254 cylinders**

Average head movement = 254 / 8 = **31.75 cylinders**

**Advantages:**

1. It reduces latency.
2. Better throughput than the FIFO method.

> **[Corrected]** The source says SSTF "minimizes latency". It picks the nearest request each time, which does not guarantee the smallest total movement.

**Disadvantages:**

1. Starvation occurs if some process has to wait for a long time until its requests are satisfied.
2. SSTF services requests for those tracks which are highly localized.

## SCAN (elevator algorithm)

The disk head constantly moves from the innermost cylinder to the outer cylinder and then it changes its direction back towards the centre. As the head moves, if there is a request for the current disk position then it is satisfied.

1. It is known as the **elevator algorithm** because it services all the requests going up and then, on reaching the top, it goes downward.
2. It needs two pieces of information: the direction of head movement and the last position of the disk head.

![Head path 60, 66, 72, 87, 150, 170, 180, 36, 15](./assets/scan.svg)

> **[Corrected]** The source captions this figure "SSTF", but it shows SCAN. The figure also leaves out the stop at 40 on the way back.

Total head movement = (66 – 60) + (72 – 66) + (87 – 72) + (150 – 87) + (170 – 150) + (180 – 170) + (180 – 40) + (40 – 36) + (36 – 15)
= 6 + 6 + 15 + 63 + 20 + 10 + 140 + 4 + 21 = **285 cylinders**

Average head movement = 285 / 8 = **35.6 cylinders**

**Advantages:**

1. Throughput is better than FIFO.
2. It is the basis for most scheduling algorithms.
3. Eliminates the discrimination.
4. No starvation.

**Disadvantages:**

1. Because of the continuous scanning of the disk from end to end, the outer tracks are visited less often than the mid-range tracks.
2. The disk arm keeps scanning between two extremes; this may result in wear and tear of the disk assembly.
3. Certain requests arriving ahead of the arm position would get immediate service, but some other requests that arrive behind the arm position will have to wait for the arm to return.

## C-SCAN (one-way elevator algorithm)

It treats the cylinders as a circular list. The head sweeps from the innermost cylinder to the outermost cylinder, satisfying the waiting requests in order of their locations. When it reaches the outermost cylinder, it sweeps back to the innermost cylinder without satisfying any requests and then starts again.

![Head path 60, 66, 72, 87, 150, 170, 180, then back to 0, then 15, 36, 40](./assets/c-scan.svg)

Total head movement = (66 – 60) + (72 – 66) + (87 – 72) + (150 – 87) + (170 – 150) + (180 – 170) + (180 – 0) + (15 – 0) + (36 – 15) + (40 – 36)
= 6 + 6 + 15 + 63 + 20 + 10 + 180 + 15 + 21 + 4 = **340 cylinders**

Average head movement = 340 / 8 = **42.5 cylinders**

> **[Corrected]** The source prints "340/8 = 35.6 = 42.5". The value 35.6 is left over from the SCAN example.

**Advantage:** Lower service variability.

**Disadvantages:**

1. The average head movement is more compared to the SCAN algorithm.
2. Increase in the total seek time.

## LOOK (SEEK)

LOOK is similar to SCAN, but stops moving inwards or outwards when there are no more requests in that direction.

![Head path 60, 66, 72, 87, 150, 170, 40, 36, 15](./assets/look.svg)

Total head movement = (170 – 60) + (170 – 15) = 110 + 155 = **265 cylinders**

Average head movement = 265 / 8 = **33.1 cylinders**

> **[Corrected]** The source gives 275 / 8 = 34.37. The head path in its own figure adds up to 265.

## C-LOOK (C-SEEK)

The head moves inwards servicing requests until there are no more requests in that direction. Then it jumps to the outermost outstanding request.

> **[Added]** The same idea works in the outward direction: the head services requests moving outwards, then jumps back to the innermost outstanding request. For this example, the path is 60, 66, 72, 87, 150, 170, 15, 36, 40. The total is 110 + 155 + 25 = 290 cylinders, an average of 36.25.

## Comparison

| Algorithm | Total head movement | Average | Goes to the disk edge | Starvation |
| --- | --- | --- | --- | --- |
| FCFS | 557 | 69.6 | No | **[Added]** No |
| SSTF | 254 | 31.75 | No | Possible |
| SCAN | 285 | 35.6 | Yes | No |
| C-SCAN | 340 | 42.5 | Yes | **[Added]** No |
| LOOK | 265 | 33.1 | No | **[Added]** No |
| C-LOOK | **[Added]** 290 | **[Added]** 36.25 | No | **[Added]** No |

## Key facts

- SCAN and C-SCAN travel to the edge of the disk even if no request is there. LOOK and C-LOOK do not.
- C-SCAN and C-LOOK serve requests in one direction only.
- SSTF can starve requests that are far from the head.

## Commonly confused

- **SCAN and LOOK:** if a question gives the last cylinder number, SCAN's total includes the trip to it. LOOK's total does not.
- **[Added] The return sweep:** the C-SCAN total here includes the return from 180 to 0. Some questions leave it out, so check the wording.

## Prerequisites

- [Disk Performance Parameters](./disk-performance.md)
