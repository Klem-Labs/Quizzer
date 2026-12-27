---
title: RAID
subject: os
topic: io-and-disk-scheduling
source: operating systems.pdf
source_pages: [84, 85, 86]
printed_pages: ["7.85", "7.86", "7.87"]
status: in_review
---

# RAID

**RAID** stands for Redundant Array of Independent Disks.

1. It is a multiple-disk database design.
2. It consists of seven levels, zero through six.
3. Characteristics of RAID levels:
   - RAID is a set of physical disk drives viewed by the OS as a single logical drive.
   - Data are distributed across the physical drives of an array in a scheme known as **striping**.
   - Redundant disk capacity is used to store parity information, which guarantees data recoverability in case of a disk failure.

> **[Added]** The last characteristic does not apply to RAID 0, which has no redundancy, or to RAID 1, which keeps full copies instead of parity.

In the notes below, $N$ is the number of data disks.

## RAID 0: non-redundant

![Strips 0 to 15 are spread in turn across four disks](./assets/raid-0.svg)

1. It does not include redundancy.
2. $N$ disks are required.
3. Data availability in RAID level 0 is lower than that of a single disk.
4. It has high data transfer capacity.
5. It has a high I/O request rate.

## RAID 1: mirrored

![Four disks hold strips 0 to 15, and four more disks hold identical copies](./assets/raid-1.svg)

1. Redundancy is achieved by the simple expedient of duplicating all the data.
2. $2N$ disks are required.
3. Data availability is higher than RAID 2, 3, 4 or 5, but lower than RAID 6.
4. Recovery from failure is simple.
5. RAID 1 costs more.

> **[Corrected]** The figure has a stray extra "Strip 7" at the top of the last mirror disk. That disk holds strips 3, 7, 11 and 15.

## RAID 2: redundancy through Hamming code

Data disks:

![Four data disks holding bits b0 to b3](./assets/raid-2-data-disks.svg)

Check disks:

![Three check disks holding f0(b), f1(b) and f2(b)](./assets/raid-2-check-disks.svg)

1. Here redundancy is achieved through a Hamming code.
2. $N + m$ disks are required.

> **[Added]** Here $m$ is the number of check disks and grows roughly as $\log_2 N$. In the figure, $N = 4$ and $m = 3$.

## RAID 3: bit-interleaved parity

![Four data disks holding bits b0 to b3 and one disk holding the parity P(b)](./assets/raid-3.svg)

1. It has bit-interleaved parity.
2. Provides parallel access.
3. $N + 1$ disks are required.

## RAID 4: block-level parity

![Four disks hold blocks 0 to 15 and a fifth disk holds all the parity blocks](./assets/raid-4.svg)

1. $N + 1$ disks are required.
2. Provides independent access.

### Updating parity

Consider an array of five drives in which $X_0$ through $X_3$ contain data and $X_4$ is the parity disk. Suppose that a write is performed that only involves a strip on disk $X_1$. Initially, for each bit $i$, we have the following relationship:

$$X_4(i) = X_3(i) \oplus X_2(i) \oplus X_1(i) \oplus X_0(i)$$

After the update, with potentially altered bits indicated by a prime symbol:

$$X_4'(i) = X_3(i) \oplus X_2(i) \oplus X_1'(i) \oplus X_0(i)$$

$$= X_3(i) \oplus X_2(i) \oplus X_1'(i) \oplus X_0(i) \oplus X_1(i) \oplus X_1(i)$$

$$= X_4(i) \oplus X_1(i) \oplus X_1'(i)$$

> **[Added]** So the new parity needs only the old parity, the old data and the new data. A small write takes 2 reads and 2 writes. In RAID 4, every write uses the single parity disk, which can become a bottleneck.

## RAID 5: block-level distributed parity

![Blocks 0 to 19 and their parity blocks are spread over five disks, with the parity block on a different disk in each row](./assets/raid-5.svg)

1. It has block-level distributed parity.
2. Provides independent access.
3. It has $N + 1$ disks.

> **[Added]** Spreading the parity avoids the parity disk bottleneck of RAID 4.

## RAID 6: dual redundancy

![Blocks 0 to 15 are spread over six disks, with two different check blocks P and Q in each row](./assets/raid-6.svg)

1. It has dual redundancy.
2. It provides independent access.
3. It has $N + 2$ disks.

> **[Added]** RAID 6 survives the failure of any two disks.

## Comparison

| Level | Redundancy | Disks required | Access |
| --- | --- | --- | --- |
| 0 | None | $N$ | **[Added]** Independent or parallel, by strip size |
| 1 | Mirroring | $2N$ | **[Added]** Independent |
| 2 | Hamming code | $N + m$ | **[Added]** Parallel |
| 3 | Bit-interleaved parity | $N + 1$ | Parallel |
| 4 | Block-level parity on one disk | $N + 1$ | Independent |
| 5 | Block-level distributed parity | $N + 1$ | Independent |
| 6 | Dual distributed parity | $N + 2$ | Independent |

### Worked example: 4 × 2 TB disks

> **[Added]** Raw capacity across 4 disks of 2 TB each is **8 TB**.

| Level | Layout | Usable capacity | Space efficiency | Disk failures tolerated |
| --- | --- | --- | --- | --- |
| **RAID 0** | 4 data | 8 TB | 100% | 0 |
| **RAID 1** | 2 data + 2 mirror | 4 TB | 50% | 1 guaranteed (2 only if in different mirror pairs) |
| **RAID 4** | 3 data + 1 dedicated parity | 6 TB | 75% | 1 |
| **RAID 5** | 3 data + 1 distributed parity | 6 TB | 75% | 1 |
| **RAID 6** | 2 data + 2 distributed parity | 4 TB | 50% | 2 |

## Key facts

- RAID 0 gives performance but no protection.
- RAID 1 needs twice the disks.
- RAID 3, 4 and 5 all need one extra disk's worth of space for parity.
- A lost block in a parity level is the XOR of the other blocks in its row.

## Commonly confused

- **RAID 3 and RAID 4:** RAID 3 interleaves bits and uses all disks for every request. RAID 4 uses blocks, so disks can serve separate requests.
- **RAID 4 and RAID 5:** RAID 4 keeps parity on one disk. RAID 5 spreads it across all disks.

## Prerequisites

- [Disk Performance Parameters](./disk-performance.md)
