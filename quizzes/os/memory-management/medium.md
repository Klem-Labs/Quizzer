# Memory Management Quiz: Medium

Interview preparation quiz based on the [memory management notes](../../../notes/os/memory-management/).

- **Part A:** 12 multiple-choice questions, one correct option each, 1 mark each.
- **Part B:** 3 interview questions to answer aloud, 4 marks each.
- **Suggested time:** 35 minutes. Keep paper ready for address calculations and block splits.

Unless a question says otherwise, 1 KB = 1024 bytes and 1 MB = 1024 KB.

## Part A: Multiple choice

### Question 1

A running process is swapped out to disk and later reloaded at a different starting address in main memory. Which address-binding scheme allows this, and how do logical and physical addresses relate in it?

- A. Compile-time binding; logical and physical addresses are identical
- B. Load-time binding; logical and physical addresses are identical
- C. Execution-time binding; logical and physical addresses differ
- D. Execution-time binding; logical and physical addresses are identical

<details>
<summary>Answer</summary>

**C.** Moving a process during execution requires delaying binding until run time (execution-time binding). The CPU generates logical addresses, and the MMU maps them to different physical addresses at run time.

In compile-time and load-time binding, logical and physical addresses are identical, and a process cannot be moved after loading. D mixes up execution-time binding with the other two schemes.

Notes: [Address Binding and Logical Addresses](../../../notes/os/memory-management/address-binding.md)

</details>

### Question 2

A programmer structures a large application into modules that can be written and compiled independently, given different protection rights, and shared across processes. Which memory management requirement does this illustrate?

- A. Physical organization, because the modules are placed in main memory
- B. Logical organization, which deals with program modules rather than moving data between main and secondary memory
- C. Relocation, because independent modules can be compiled separately
- D. Protection, because it stops processes from interfering with each other

<details>
<summary>Answer</summary>

**B.** Logical organization handles programs and data as modules, which allows independent compilation, per-module protection and sharing across processes.

A is the common mix-up: physical organization is about managing the flow of information between main memory and secondary memory. C and D describe other requirements, though protection benefits from modular organization.

Notes: [Memory Hierarchy and Management Requirements](../../../notes/os/memory-management/memory-requirements.md)

</details>

### Question 3

A system uses fixed partitioning with four equal-size user partitions of 4 MB each. Three processes of sizes 1.5 MB, 3.2 MB and 2.5 MB are loaded, and a fourth process of 4.5 MB arrives. Which statement is correct?

- A. Total internal fragmentation is 4.8 MB, and the 4.5 MB process cannot fit into the remaining 4 MB partition
- B. Total external fragmentation is 4.8 MB, and compaction would let the 4.5 MB process run
- C. Total internal fragmentation is 8.8 MB, and the 4.5 MB process can run in the free partition
- D. Total internal fragmentation is 4.8 MB, and coalescing the unused space inside the three partitions allows the 4.5 MB process to fit

<details>
<summary>Answer</summary>

**A.** Internal fragmentation inside each occupied partition is:

- (4 − 1.5) = 2.5 MB
- (4 − 3.2) = 0.8 MB
- (4 − 2.5) = 1.5 MB

Total internal fragmentation = 2.5 + 0.8 + 1.5 = 4.8 MB. Even though 4.8 + 4 = 8.8 MB is unused in total, the 4.5 MB process is larger than the 4 MB partition size and cannot be loaded without overlaying.

B mislabels internal fragmentation as external. C counts the completely free 4 MB partition as internal fragmentation. D misuses coalescing, which only merges adjacent free holes, not unused space inside allocated partitions.

Notes: [Fixed and Dynamic Partitioning](../../../notes/os/memory-management/fixed-and-dynamic-partitioning.md)

</details>

### Question 4

In a dynamic partitioning system, the free blocks (in memory order) are:

`10M, 24M, 9M, 6M, 20M, 14M, 30M`

The last allocation was made inside the `24M` block, so next fit begins scanning at `9M`. A new request of `12M` arrives. Which blocks are chosen by **first fit, best fit and next fit**, respectively?

- A. 24M, 14M, 20M
- B. 24M, 20M, 14M
- C. 20M, 14M, 24M
- D. 24M, 14M, 30M

<details>
<summary>Answer</summary>

**A.**

| Algorithm | Block chosen | Left over |
| --- | --- | --- |
| First fit (from start) | 24M | 12M |
| Best fit (smallest ≥ 12M) | 14M | 2M |
| Next fit (starting at 9M) | 20M | 8M |

B swaps best fit and next fit. C starts first fit after the last allocation instead of from the beginning. D chooses 30M, which is what worst fit would select.

Notes: [Fixed and Dynamic Partitioning](../../../notes/os/memory-management/fixed-and-dynamic-partitioning.md)

</details>

### Question 5

In a dynamic partitioning system, a process finishes and leaves a 15 KB hole directly between two existing free holes of 20 KB and 25 KB. Nearby, another 40 KB free hole is separated from them by a running process. Which actions combine the first three holes into 60 KB, and then combine all four into 100 KB?

- A. Coalescing forms the 60 KB hole; compaction (which needs dynamic relocation) is needed to form the 100 KB hole
- B. Compaction forms the 60 KB hole; coalescing is needed to form the 100 KB hole
- C. Coalescing alone forms the 100 KB hole without moving the running process
- D. Compaction is not possible with dynamic partitioning because partition sizes are fixed

<details>
<summary>Answer</summary>

**A.** Coalescing merges holes that are already adjacent (20 + 15 + 25 = 60 KB) without moving any process. To combine the 60 KB hole with the separated 40 KB hole, the OS must use compaction to relocate the running process, which requires dynamic relocation.

B swaps the two terms. C forgets that coalescing cannot jump over an allocated process. D describes fixed partitioning, not dynamic partitioning.

Notes: [Fixed and Dynamic Partitioning](../../../notes/os/memory-management/fixed-and-dynamic-partitioning.md), [Address Binding and Logical Addresses](../../../notes/os/memory-management/address-binding.md)

</details>

### Question 6

A buddy system manages a single 512 KB block, with a minimum block size of 32 KB. Three requests arrive in order: **A = 70 KB**, **B = 130 KB**, **C = 50 KB**. What is the total internal fragmentation caused by A, B and C, and what free memory remains?

- A. 198 KB internal fragmentation; one 64 KB free block remains
- B. 198 KB internal fragmentation; two 32 KB free blocks remain
- C. 64 KB internal fragmentation; one 64 KB free block remains
- D. 262 KB internal fragmentation; no free blocks remain

<details>
<summary>Answer</summary>

**A.** Each request is rounded up to the smallest power of 2 that fits:

| Step | Request | Block given | Internal waste | Layout after step |
| --- | --- | --- | --- | --- |
| Start | | | | 512K free |
| A | 70K | 128K | 58K | A 128K, 128K free, 256K free |
| B | 130K | 256K | 126K | A 128K, 128K free, B 256K |
| C | 50K | 64K | 14K | A 128K, C 64K, 64K free, B 256K |

Total internal fragmentation = 58 + 126 + 14 = 198 KB, and one 64 KB free block remains.

B splits the remaining 64 KB block unnecessarily. C reports the leftover free block instead of the waste inside A, B and C. D adds the 64 KB free block to the internal fragmentation (198 + 64 = 262 KB).

Notes: [Buddy System](../../../notes/os/memory-management/buddy-system.md)

</details>

### Question 7

In a 1 MB buddy system, memory is currently laid out in address order as:

- `0–256K`: Process A
- `256K–512K`: Process B
- `512K–768K`: free
- `768K–1024K`: Process C

Process B is released, so `256K–512K` and `512K–768K` are now both free. What happens next if a 300 KB request arrives?

- A. The two 256 KB blocks merge into a 512 KB block and satisfy the request
- B. They cannot merge because they are not buddies, so the 300 KB request cannot be satisfied even though 512 KB is free
- C. Both 256 KB blocks are split into 128 KB blocks to allow coalescing
- D. The OS compacts A and C together as part of standard buddy coalescing

<details>
<summary>Answer</summary>

**B.** The 1 MB block was split into `0–512K` and `512K–1024K`. Therefore:

- The buddy of `256K–512K` is `0–256K` (still occupied by A).
- The buddy of `512K–768K` is `768K–1024K` (still occupied by C).

Adjacent free blocks of equal size are not necessarily buddies; they must come from splitting the same parent block. A 300 KB request needs a 512 KB block, so it fails here due to external fragmentation.

A confuses adjacency with being buddies. C and D are not part of the buddy system's coalescing rule.

Notes: [Buddy System](../../../notes/os/memory-management/buddy-system.md)

</details>

### Question 8

A system uses simple paging with a 16-bit logical address space and a page size of 2 KB. Part of a process's page table is:

| Page | Frame |
| --- | --- |
| 0 | 5 |
| 1 | 2 |
| 2 | 9 |
| 3 | 1 |

What is the physical address (in decimal) corresponding to the logical address `4620`?

- A. `18956`
- B. `18620`
- C. `4620`
- D. `19052`

<details>
<summary>Answer</summary>

**A.** With a page size of 2 KB = 2048 bytes:

- Page number = ⌊4620 / 2048⌋ = **2**
- Offset = 4620 − (2 × 2048) = 4620 − 4096 = **524**

From the page table, page 2 is in frame **9**. The offset is unchanged, so:

- Physical address = 9 × 2048 + 524 = 18432 + 524 = **18956**

B treats 2 KB as 2000 bytes (`9 × 2000 + 620`). C leaves the logical address untranslated (it happens to equal `2 × 2048 + 524`, using page 2's number instead of its frame). D mixes 2048 for the frame base with 2000 for the offset (`9 × 2048 + 620`).

Notes: [Paging](../../../notes/os/memory-management/paging.md)

</details>

### Question 9

A processor uses 20-bit logical addresses and a page size of 4 KB ($2^{12}$ bytes). How many bits are used for the page number, how many pages are in the logical address space, and what is the internal fragmentation for a 10 KB process?

- A. 8 bits, 256 pages, 2 KB internal fragmentation
- B. 12 bits, 4096 pages, 2 KB internal fragmentation
- C. 8 bits, 256 pages, 0 KB internal fragmentation
- D. 8 bits, 256 pages, 6 KB internal fragmentation

<details>
<summary>Answer</summary>

**A.** A 4 KB ($2^{12}$) page needs 12 bits for the offset, leaving 20 − 12 = **8 bits** for the page number. That gives $2^8 =$ **256 pages** in the logical address space.

A 10 KB process uses 3 pages (3 × 4 KB = 12 KB): two full pages and 2 KB of the third page. The remaining 12 − 10 = **2 KB** is internal fragmentation.

B swaps the page number and offset bits. C forgets that paging still suffers from internal fragmentation in a process's last page. D miscalculates the unused portion of the last page.

Notes: [Paging](../../../notes/os/memory-management/paging.md)

</details>

### Question 10

A system uses segmentation with the following segment table:

| Segment | Base | Length |
| --- | --- | --- |
| 0 | 1200 | 400 |
| 1 | 3500 | 600 |
| 2 | 5000 | 250 |

What happens for the logical addresses `(0, 400)`, `(1, 550)` and `(2, 300)`?

- A. `(0, 400)` → `1600`; `(1, 550)` → `4050`; `(2, 300)` → trap
- B. `(0, 400)` → trap; `(1, 550)` → `4050`; `(2, 300)` → trap
- C. `(0, 400)` → trap; `(1, 550)` → `550`; `(2, 300)` → `5300`
- D. `(0, 400)` → `1600`; `(1, 550)` → `4050`; `(2, 300)` → `5300`

<details>
<summary>Answer</summary>

**B.** An address is invalid (causes a trap) whenever `offset >= length`:

- `(0, 400)`: 400 ≥ 400 → **trap** (valid offsets for length 400 are 0 to 399)
- `(1, 550)`: 550 < 600 → 3500 + 550 = **4050**
- `(2, 300)`: 300 ≥ 250 → **trap**

A and D miss the boundary check `offset >= length`, treating offset 400 as valid. C omits the base address for segment 1 and skips the bounds check for segment 2.

Notes: [Segmentation](../../../notes/os/memory-management/segmentation.md)

</details>

### Question 11

Why does simple paging not need a length check on the offset during address translation, whereas segmentation does?

- A. In paging, every possible offset fits inside a page because all pages have the same fixed size, whereas segments vary in length
- B. In paging, pages are always loaded into contiguous frames
- C. In segmentation, the physical address is formed by joining bits rather than adding a base and an offset
- D. In paging, the programmer manually checks the offset before issuing the address

<details>
<summary>Answer</summary>

**A.** With a page size of $2^n$, every $n$-bit offset is automatically within the page. Because segments have unequal lengths, the hardware must compare the offset against the segment's limit and trap if `offset >= length`.

B is false (non-contiguous loading is the main point of paging). C has it backwards: paging joins bits and segmentation adds base plus offset. D is false because paging is invisible to the programmer.

Notes: [Segmentation](../../../notes/os/memory-management/segmentation.md), [Paging](../../../notes/os/memory-management/paging.md)

</details>

### Question 12

A system using simple paging has 10 frames (0–9). Process A (3 pages), B (2 pages) and C (3 pages) are loaded in order, occupying frames 0–7. Process B is then swapped out, and Process D (4 pages) arrives. Can D be loaded without moving A or C, and what frames does it occupy?

- A. No, because no single run of 4 contiguous frames is free
- B. Yes; D occupies frames 3, 4, 8 and 9, so its pages are non-contiguous
- C. Yes, but only after compacting C down to frame 3 so D gets frames 6–9
- D. Yes; D replaces C in frames 5–7 and uses frame 8

<details>
<summary>Answer</summary>

**B.** After B is swapped out, the free frame list is `3, 4, 8, 9` — four free frames in total. Simple paging allows a process's pages to be loaded into any free frames, so D is loaded non-contiguously:

- D.0 → frame 3
- D.1 → frame 4
- D.2 → frame 8
- D.3 → frame 9

A assumes contiguous allocation. C confuses paging with dynamic partitioning, which would need compaction. D needlessly evicts a running process.

Notes: [Paging](../../../notes/os/memory-management/paging.md)

</details>

## Part B: Interview questions

Answer each one aloud in about two minutes before you open the answer. Give yourself one mark per point covered.

### Question 13

Compare fixed partitioning, dynamic partitioning, the buddy system, paging and segmentation in terms of fragmentation. What trade-offs would you highlight if asked to choose among them?

<details>
<summary>Marking points</summary>

1. **Internal fragmentation only:** fixed partitioning (often large waste inside partitions) and simple paging (small, averaging about half a page per process in the last page).
2. **External fragmentation only:** dynamic partitioning (allocates exact sizes, leaves scattered small holes) and segmentation (variable-size segments allocated into dynamic partitions).
3. **Both types:** the buddy system has internal fragmentation from rounding requests up to powers of 2, and external fragmentation when adjacent free blocks are not buddies and cannot merge.
4. **Trade-off / recommendation:** paging eliminates external fragmentation and avoids expensive compaction with simple fixed-size frames, while segmentation aligns better with a program's logical modules (protection and sharing) at the cost of external fragmentation.

**Likely follow-up:** "How do you reduce internal fragmentation in fixed partitioning without switching to paging?" Use unequal-size partitions (with either one queue per partition or a single queue that picks the smallest fitting free partition).

</details>

### Question 14

Walk through how the hardware translates a logical address to a physical address in simple paging versus segmentation. Why do their table entries and address calculations differ?

<details>
<summary>Marking points</summary>

1. **Paging translation:** split the logical address into page number and offset; index the page table to get the frame number; join (concatenate) the frame number and unchanged offset to form the physical address.
2. **Segmentation translation:** split the logical address into segment number and offset; index the segment table to get the base address and length; verify `offset < length` (trap otherwise); add `base + offset` to form the physical address.
3. **Why tables and arithmetic differ:** pages and frames are equal power-of-2 sizes, so only the frame number is needed and bit-joining works with no bounds check. Segments are variable lengths placed anywhere, so each entry needs both base and limit, and the hardware must check bounds and add.
4. **Programmer visibility:** paging is hidden from the programmer, whereas segmentation reflects logical modules and requires awareness of the maximum segment size.

**Likely follow-up:** "What happens if an offset equals a segment's length?" It triggers a trap for an addressing error, because valid offsets run from `0` to `length − 1`.

</details>

### Question 15

Explain how the buddy system works as a compromise between fixed and dynamic partitioning. What happens during allocation and deallocation, and why can two adjacent free blocks sometimes not be merged?

<details>
<summary>Marking points</summary>

1. **Structure:** blocks come in powers of 2 ($2^L$ to $2^U$), and the OS keeps a separate free list for each size $2^i$.
2. **Allocation:** round request size $S$ up to the smallest power of 2 that fits; if no block of that size is free, split a larger free block in half repeatedly until the right size is produced.
3. **Deallocation:** when a block is freed, check whether its buddy is also free; if so, remove both from the $i$ list and coalesce them into one block on the $(i + 1)$ list, repeating up the chain.
4. **Why adjacent blocks may not merge:** two free neighbours of equal size can only be coalesced if they are buddies—meaning they came from splitting the same parent block. Otherwise they remain separate and cause external fragmentation.

**Likely follow-up:** "What kind of fragmentation is introduced when a 100 KB request is given a 128 KB block?" Internal fragmentation of 28 KB inside the allocated block.

</details>

## Scoring

Part A is worth 12 marks and Part B is worth 12 marks.

| Score | Suggested next step |
| --- | --- |
| 20–24 | Move on to harder problems |
| 14–19 | Reread the notes linked from the questions you missed |
| Below 14 | Reread the topic, then redo the worked examples by hand |
