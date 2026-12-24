# I/O and Disk Scheduling Quiz: Medium

Interview preparation quiz based on the [I/O and disk scheduling notes](../../../notes/os/io-and-disk-scheduling/).

- **Part A:** 12 multiple-choice questions, one correct option each, 1 mark each.
- **Part B:** 3 interview questions to answer aloud, 4 marks each.
- **Suggested time:** 35 minutes. Keep paper ready for head-movement calculations.

Unless a question says otherwise, follow the conventions in the notes: convert rpm to revolutions per second before computing rotational delay or transfer time, and check whether a disk scheduling question includes the return sweep.

## Part A: Multiple choice

### Question 1

In the logical structure of a local peripheral device, which layer converts requested operations and data into sequences of I/O instructions, channel commands and controller orders?

- A. Logical I/O
- B. Directory management
- C. Device I/O
- D. Scheduling and control

<details>
<summary>Answer</summary>

**C.** Device I/O sits between logical I/O and scheduling and control, translating high-level requests into the exact sequences of I/O instructions, channel commands and controller orders needed by the hardware.

Logical I/O handles general operations such as `open`, `close`, `read` and `write` without dealing with device control details. Scheduling and control queues operations, handles interrupts and reports I/O status. Directory management belongs to the file system structure, where it maps symbolic file names to identifiers.

Notes: [I/O System Structure](../../../notes/os/io-and-disk-scheduling/io-system-structure.md)

</details>

### Question 2

A process reads data block by block from a disk. Each block takes `T = 120 µs` to input from the device, the process spends `C = 80 µs` computing between input requests, and copying a block from an OS buffer to user memory takes `M = 10 µs`.

What is the estimated execution time per block with **single buffering** and with **double buffering**?

- A. 130 µs and 120 µs
- B. 120 µs and 130 µs
- C. 200 µs and 120 µs
- D. 130 µs and 90 µs

<details>
<summary>Answer</summary>

**A.**

- Single buffering: `max[C, T] + M = max[80, 120] + 10 = 130 µs`
- Double buffering: `max[C, T] = max[80, 120] = 120 µs`

With double buffering, the OS fills one buffer while the process works with the other, hiding the move time `M` and eliminating the extra copy cost per block.

B swaps the two values. C uses the no-buffering formula (`T + C = 200 µs`) for single buffering. D mistakenly uses `min[C, T] + M` instead of `max[C, T]` for double buffering.

Notes: [I/O Buffering](../../../notes/os/io-and-disk-scheduling/io-buffering.md)

</details>

### Question 3

Which statement accurately contrasts **automatic buffering** with **explicit buffering** for message passing between a sender and a receiver?

- A. Automatic buffering uses exactly two buffers; explicit buffering uses more than two
- B. Automatic buffering blocks the sender when the queue is full; explicit buffering never blocks
- C. Explicit buffering eliminates all copy overhead by writing directly to user memory
- D. Automatic buffering provides an indefinite-length queue so the sender never blocks, at the cost of potential memory waste

<details>
<summary>Answer</summary>

**D.** Automatic buffering provides an indefinite-length queue, so the sender never blocks when copying a message; reserving a large region of memory to achieve this typically wastes memory. Explicit buffering specifies a fixed queue size, so memory waste is less likely, but the sender blocks if the requested space exceeds what is available.

A confuses these terms with double buffering and circular buffering. B swaps their blocking behaviour. C describes the goal of unbuffered transfers, not explicit buffering.

Notes: [I/O Buffering](../../../notes/os/io-and-disk-scheduling/io-buffering.md)

</details>

### Question 4

A hard disk has an average seek time of 6 ms and spins at 12,000 rpm. Each track holds 250 sectors of 512 bytes. What is the total average access time to read **4 contiguous sectors** (2,048 bytes) on the same track?

- A. 8.50 ms
- B. 8.58 ms
- C. 8.52 ms
- D. 11.08 ms

<details>
<summary>Answer</summary>

**B.** First convert rpm to revolutions per second:

- `r = 12,000 / 60 = 200` revolutions/second, so one full revolution takes `1 / 200 s = 5 ms`
- Average rotational delay = `1 / (2r) = 2.5 ms`
- Transfer time = `b / (rN) = (4 / 250) × 5 ms = 0.08 ms`
- Total average access time = `6 + 2.5 + 0.08 = 8.58 ms`

D forgets to halve the revolution time (`6 + 5 + 0.08 = 11.08 ms`). C computes the transfer time for 1 sector (`0.02 ms`) instead of 4. A omits transfer time altogether.

Notes: [Disk Performance Parameters](../../../notes/os/io-and-disk-scheduling/disk-performance.md)

</details>

### Question 5

A disk has cylinders 0 to 199. The head starts at cylinder **50** and the request queue is:

`82, 170, 43, 140, 24, 16, 190`

What is the total head movement (in cylinders) under **FCFS** and under **SSTF**?

- A. FCFS 642, SSTF 208
- B. FCFS 208, SSTF 642
- C. FCFS 642, SSTF 314
- D. FCFS 592, SSTF 208

<details>
<summary>Answer</summary>

**A.**

- **FCFS** path: `50 → 82 → 170 → 43 → 140 → 24 → 16 → 190`
  - Movement: `(82 − 50) + (170 − 82) + (170 − 43) + (140 − 43) + (140 − 24) + (24 − 16) + (190 − 16)`
  - `= 32 + 88 + 127 + 97 + 116 + 8 + 174 = 642 cylinders`
- **SSTF** always picks the nearest unserviced request. From 50, cylinder 43 (distance 7) is closer than 82 (distance 32).
  - Path: `50 → 43 → 24 → 16 → 82 → 140 → 170 → 190`
  - Movement: `7 + 19 + 8 + 66 + 58 + 30 + 20 = 208 cylinders`

B swaps the two answers. C gives the LOOK total for SSTF. D drops the initial move from 50 to 82 (or makes an arithmetic error in the first step).

Notes: [Disk Scheduling Algorithms](../../../notes/os/io-and-disk-scheduling/disk-scheduling.md)

</details>

### Question 6

Using the same disk (cylinders 0 to 199) and request queue:

`82, 170, 43, 140, 24, 16, 190`

The head starts at cylinder **50** and is initially moving **outwards** (towards higher cylinder numbers). What is the total head movement under **SCAN** and under **LOOK**?

- A. SCAN 314, LOOK 332
- B. SCAN 332, LOOK 341
- C. SCAN 391, LOOK 314
- D. SCAN 332, LOOK 314

<details>
<summary>Answer</summary>

**D.** Both algorithms move outwards serving `82, 140, 170, 190`, then reverse to serve `43, 24, 16`. The only difference is whether the head continues to the disk edge (cylinder 199).

- **SCAN** path: `50 → 82 → 140 → 170 → 190 → 199 → 43 → 24 → 16`
  - Movement: `(199 − 50) + (199 − 16) = 149 + 183 = 332 cylinders`
- **LOOK** path: `50 → 82 → 140 → 170 → 190 → 43 → 24 → 16`
  - Movement: `(190 − 50) + (190 − 16) = 140 + 174 = 314 cylinders`

SCAN travels 18 extra cylinders: 9 out from 190 to 199 and 9 back.

A swaps SCAN and LOOK. B substitutes C-LOOK (`341`) for LOOK. C substitutes C-SCAN (`391`) for SCAN.

Notes: [Disk Scheduling Algorithms](../../../notes/os/io-and-disk-scheduling/disk-scheduling.md)

</details>

### Question 7

With the same disk (cylinders 0 to 199), initial position **50** moving **outwards**, and request queue:

`82, 170, 43, 140, 24, 16, 190`

What is the total head movement under **C-SCAN**, **including** the return sweep from cylinder 199 back to cylinder 0?

- A. 192 cylinders
- B. 341 cylinders
- C. 391 cylinders
- D. 332 cylinders

<details>
<summary>Answer</summary>

**C.** C-SCAN sweeps outwards to the end of the disk, jumps back to cylinder 0 without servicing requests, then sweeps outwards again to service the remaining requests.

- Path: `50 → 82 → 140 → 170 → 190 → 199 → 0 → 16 → 24 → 43`
- Movement: `(199 − 50) + (199 − 0) + (43 − 0) = 149 + 199 + 43 = 391 cylinders`

A (`192`) leaves out the 199-cylinder return sweep. B (`341`) is the C-LOOK total, which jumps from 190 directly to 16 instead of going to 199 and 0. D (`332`) is the SCAN total.

Notes: [Disk Scheduling Algorithms](../../../notes/os/io-and-disk-scheduling/disk-scheduling.md)

</details>

### Question 8

Which statement about disk scheduling algorithms is correct?

- A. SSTF guarantees the smallest possible total head movement for any fixed queue
- B. C-SCAN trades higher average head movement than SCAN for lower service variability
- C. SCAN always gives mid-range tracks longer wait times than outer tracks
- D. FCFS cannot cause poor throughput as long as there is no starvation

<details>
<summary>Answer</summary>

**B.** Because C-SCAN serves requests in only one direction, the wait time for requests arriving just behind the head is more uniform than in SCAN, at the cost of extra head movement on the return sweep.

A is false because SSTF is greedy: picking the closest request at each step does not guarantee the global minimum total movement. C reverses the real effect: in SCAN, the outer tracks are visited less often than mid-range tracks. D is false because FCFS has no starvation yet still suffers from random back-and-forth head movement and poor throughput.

Notes: [Disk Scheduling Algorithms](../../../notes/os/io-and-disk-scheduling/disk-scheduling.md)

</details>

### Question 9

A server has **6 identical 4 TB disks**. What is the usable data capacity if they are configured as **RAID 0**, **RAID 1** (mirrored pairs), **RAID 5** and **RAID 6**, respectively?

- A. 24 TB, 12 TB, 16 TB, 20 TB
- B. 24 TB, 12 TB, 20 TB, 16 TB
- C. 20 TB, 12 TB, 16 TB, 12 TB
- D. 24 TB, 16 TB, 20 TB, 16 TB

<details>
<summary>Answer</summary>

**B.** With 6 disks of 4 TB each:

- **RAID 0** (`N` disks, no redundancy): `6 × 4 = 24 TB`
- **RAID 1** (`2N` disks, mirrored): `N = 3`, so `3 × 4 = 12 TB`
- **RAID 5** (`N + 1` disks, single distributed parity): `N = 5`, so `5 × 4 = 20 TB`
- **RAID 6** (`N + 2` disks, dual distributed parity): `N = 4`, so `4 × 4 = 16 TB`

A swaps RAID 5 and RAID 6. C subtracts a parity disk from RAID 0, 5 and 6. D gives RAID 1 four data disks instead of three.

Notes: [RAID](../../../notes/os/io-and-disk-scheduling/raid.md)

</details>

### Question 10

In a five-disk **RAID 4** array (`X0` to `X3` hold data, `X4` holds parity), a single strip on disk `X1` is updated from `X1` to `X1'`. How is the new parity `X4'` calculated, and what disk operations does this small write require?

- A. `X4' = X0 ⊕ X1' ⊕ X2 ⊕ X3`, requiring 1 read and 1 write
- B. `X4' = X4 ⊕ X1'`, requiring 1 read and 2 writes
- C. `X4' = X4 ⊕ X1 ⊕ X1'`, requiring 4 reads and 1 write
- D. `X4' = X4 ⊕ X1 ⊕ X1'`, requiring 2 reads and 2 writes

<details>
<summary>Answer</summary>

**D.** Because XOR is its own inverse (`X1 ⊕ X1 = 0`), the updated parity depends only on the old parity, the old data and the new data:

`X4' = X4 ⊕ X1 ⊕ X1'`

To perform this update, the controller reads old `X1` and old `X4` (**2 reads**), computes `X4'`, and writes new `X1'` and new `X4'` (**2 writes**).

A writes the correct full-row definition of parity, but forgets that computing it from scratch requires reading `X0`, `X2` and `X3` (and writing both `X1'` and `X4'`). B omits `X1`, which would leave the old data XORed into the parity. C has the right formula but the wrong I/O count.

Notes: [RAID](../../../notes/os/io-and-disk-scheduling/raid.md)

</details>

### Question 11

How does **RAID 3** differ from **RAID 4** when servicing I/O requests?

- A. RAID 3 uses bit-interleaved parity with parallel access across all disks; RAID 4 uses block-level parity with independent access
- B. RAID 3 uses distributed parity across all disks; RAID 4 keeps all parity on one disk
- C. RAID 3 survives two simultaneous disk failures; RAID 4 survives only one
- D. RAID 3 uses mirroring; RAID 4 uses Hamming codes

<details>
<summary>Answer</summary>

**A.** Both RAID 3 and RAID 4 require `N + 1` disks for single parity, but RAID 3 interleaves data at the bit level and engages every disk for each request (parallel access). RAID 4 stores data in blocks on separate disks, allowing independent access to different requests at the same time.

B describes the difference between **RAID 4 and RAID 5**. C describes **RAID 6** versus single-parity levels. D confuses **RAID 1** and **RAID 2**.

Notes: [RAID](../../../notes/os/io-and-disk-scheduling/raid.md)

</details>

### Question 12

A disk cache uses **two-section frequency-based replacement** (a stack divided into a *new* section at the top and an *old* section at the bottom). Which sequence of actions happens on a cache **hit** and on a cache **miss**?

- A. On a hit, increment the count and move the block to the top regardless of section; on a miss, replace the LRU block in the whole stack
- B. On a hit in the new section, increment the count; on a hit in the old section, leave the count unchanged; on a miss, bring the new block in with count 0
- C. On a hit, move the block to the top and increment its count only if it was not already in the new section; on a miss, insert the new block at the top with count 1 and replace the smallest-count block in the old section (tie-broken by LRU)
- D. On a hit, leave the block in place; on a miss, replace the block with the smallest count in the new section

<details>
<summary>Answer</summary>

**C.** Two-section frequency-based replacement combines recency and frequency while filtering out short bursts:

- A hit moves the block to the top (MRU position), but **does not** increment its reference count if it was already in the new section.
- A hit on a block in the old section **does** increment its count by 1.
- A miss brings the new block into the top of the stack with count 1, and evicts the block with the lowest count from the **old** section (breaking ties with LRU).

A ignores the section rule, which would let a bursty block inflate its count. B inverts the increment rule and starts new blocks at 0 instead of 1. D evicts from the new section, which would throw away the most recently fetched blocks.

Notes: [Disk Cache](../../../notes/os/io-and-disk-scheduling/disk-cache.md)

</details>

## Part B: Interview questions

Answer each one aloud in about two minutes before you open the answer. Give yourself one mark per point covered.

### Question 13

A busy multi-user file server is currently using **SSTF** for disk scheduling. Users whose files live near the edges of the disk complain of occasional extreme delays, even though average throughput looks good. Diagnose the problem and compare **SCAN**, **LOOK** and **C-SCAN** as replacements.

<details>
<summary>Marking points</summary>

1. **Diagnosis:** SSTF can cause **starvation**. It always picks the request closest to the current head position, so a steady stream of requests clustered in one region keeps far-away requests waiting indefinitely.
2. **SCAN vs LOOK:** SCAN sweeps across the disk in one direction and reverses at the end, eliminating starvation. However, SCAN travels all the way to the disk edge even when no request is there; LOOK stops at the last pending request in that direction, reducing wasted movement.
3. **C-SCAN trade-off:** C-SCAN sweeps in only one direction and jumps back to the start without servicing requests. Its average head movement is higher than SCAN's, but it gives **lower service variability** (more uniform wait times) because outer tracks are not disadvantaged relative to mid-range tracks.
4. **Recommendation:** for a multi-user server where predictable latency matters alongside throughput, choose **C-SCAN** (or **C-LOOK** to avoid unnecessary travel to the disk edge).

**Likely follow-up:** "Does SSTF at least guarantee the minimum total head movement for a static batch of requests?" No — SSTF is greedy and only picks the nearest next cylinder; it does not guarantee the global minimum.

</details>

### Question 14

You are designing storage for a database server that receives frequent small random writes and must stay online if a disk fails. You have 6 identical drives. How would you compare **RAID 0**, **RAID 1**, **RAID 4**, **RAID 5** and **RAID 6** for this workload?

<details>
<summary>Marking points</summary>

1. **Eliminate RAID 0:** it gives the highest capacity (all 6 drives) and strong performance, but has **no redundancy** — its availability is actually worse than a single disk.
2. **Why RAID 4 falls short:** RAID 4 offers `N + 1` capacity (5 data drives) and independent block access, but every write must update the **single parity disk**, creating a severe write bottleneck. Each small write also costs **2 reads and 2 writes**.
3. **RAID 5 vs RAID 6:** RAID 5 distributes parity across all drives, removing the single-parity bottleneck while keeping 5 drives' worth of usable capacity. RAID 6 uses dual distributed parity (`N + 2`), reducing usable capacity to 4 drives, but it survives **two simultaneous disk failures**.
4. **RAID 1 trade-off:** mirroring gives simple recovery and high availability without parity calculation overhead, at the highest cost — only 3 drives' worth of usable capacity (half the array).

**Likely follow-up:** "What happens in a RAID 5 array if one disk dies and you need to reconstruct a missing block?" Each lost block is reconstructed as the XOR of the remaining blocks in the same row (stripe).

</details>

### Question 15

Why can pure **LRU** and pure **LFU** both perform poorly for a disk cache in main memory, and how does **frequency-based replacement** address both problems?

<details>
<summary>Marking points</summary>

1. **Where the cache sits and LRU's weakness:** a disk cache lives in main memory and holds copies of disk sectors. Pure LRU looks only at recency and ignores how often a block is used, so a one-off sequential scan can push out frequently needed blocks.
2. **LFU's weakness:** pure LFU counts every reference equally. If a block is hit many times in a short burst and then never used again, its high count keeps it pinned in the cache long after it is cold.
3. **How frequency-based replacement fixes it:** it arranges cached blocks in a stack with a **new section** at the top. A hit moves the block to the top, but its count is incremented **only** if it was not already in the new section. That prevents short bursts from inflating counts.
4. **Eviction and three-section variant:** on a miss, the new block enters at the top with count 1 and only blocks in the **old section** are eligible for replacement (lowest count, tie-broken by LRU). Adding a **middle section** gives fairly frequently used blocks time to build up their count before becoming eligible for eviction.

**Likely follow-up:** "How is a disk cache different from a buffer or a spool?" A cache holds a faster copy of data stored elsewhere (on disk). A buffer holds data in transit and may be the only copy. A spool holds output for a device that can serve only one job at a time, such as a printer.

</details>

## Scoring

Part A is worth 12 marks and Part B is worth 12 marks.

| Score | Suggested next step |
| --- | --- |
| 20–24 | Move on to harder problems |
| 14–19 | Reread the notes linked from the questions you missed |
| Below 14 | Reread the topic, then redo the worked examples by hand |
