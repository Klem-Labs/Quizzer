# Virtual Memory Quiz: Medium

Interview preparation quiz based on the [virtual memory notes](../../../notes/os/virtual-memory/).

- **Part A:** 12 multiple-choice questions, one correct option each, 1 mark each.
- **Part B:** 3 interview questions to answer aloud, 4 marks each.
- **Suggested time:** 35 minutes. Keep paper ready for page replacement traces and EMAT calculations.

Unless a question says otherwise, assume page frames start empty and page tables are single-level.

## Part A: Multiple choice

### Question 1

A running process generates a logical address whose page table entry has its present bit set to `P = 0`. What determines whether the OS loads the page from disk and resumes the process, or terminates it with an error?

- A. Whether the modified bit `M` is set to 1
- B. Whether a free frame is currently available in main memory
- C. Whether the page is a valid page in the process's virtual address space
- D. Whether the page number is also present in the TLB

<details>
<summary>Answer</summary>

**C.** A page fault occurs when a process accesses a *valid* page that is not currently in main memory; the OS loads it and continues the process. An access to an invalid address is an error.

`M` only indicates whether a resident page must be written back to disk when replaced. Whether a free frame exists decides whether a victim page must be replaced, not whether the access is valid. A TLB miss happens for valid resident pages too.

Notes: [Virtual Memory and Demand Paging](../../../notes/os/virtual-memory/demand-paging.md)

</details>

### Question 2

A system with a single-level page table and no page faults has a TLB access time of 15 ns and a main memory access time of 100 ns. If the TLB hit ratio is 90%, what is the effective memory access time (EMAT)?

- A. 110 ns
- B. 123.5 ns
- C. 125 ns
- D. 135 ns

<details>
<summary>Answer</summary>

**C.** With hit ratio $h = 0.9$, TLB access time $c = 15$ ns and memory access time $m = 100$ ns:

$$\text{EMAT} = h(c + m) + (1 - h)(c + 2m) = 0.9(115) + 0.1(215) = 103.5 + 21.5 = 125\text{ ns}$$

A ignores the TLB access time ($0.9 \times 100 + 0.1 \times 200$). B charges the TLB lookup only on a hit, forgetting you still check the TLB on a miss. D uses $c + 3m$ on a miss, which applies to a two-level page table rather than a single-level one.

Notes: [TLB and Effective Memory Access Time](../../../notes/os/virtual-memory/tlb-and-effective-access-time.md)

</details>

### Question 3

A system has a main memory access time of 100 ns and a page fault service time of 8 ms. To keep the effective memory access time at or below 200 ns, what is the maximum allowable page fault rate $p$?

- A. $1.25 \times 10^{-6}$
- B. $1.25 \times 10^{-5}$
- C. $2.5 \times 10^{-5}$
- D. $1.25 \times 10^{-2}$

<details>
<summary>Answer</summary>

**B.** Convert both times to nanoseconds: $s = 8\text{ ms} = 8{,}000{,}000\text{ ns}$ and $m = 100\text{ ns}$.

$$p \times 8{,}000{,}000 + (1 - p) \times 100 \le 200$$
$$p \times 7{,}999{,}900 \le 100$$
$$p \le \frac{100}{7{,}999{,}900} \approx 1.25 \times 10^{-5}$$

That is at most about 1 page fault in every 80,000 memory references.

C comes from setting $p \times s \le 200$ and ignoring the base memory access time. D confuses milliseconds with microseconds, and A is off by a factor of 10.

Notes: [TLB and Effective Memory Access Time](../../../notes/os/virtual-memory/tlb-and-effective-access-time.md)

</details>

### Question 4

A computer has a 32-bit virtual address space, a 4 KB page size, and 4-byte page table entries. How much memory is required for a single-level page table of one process?

- A. 1 MB
- B. 2 MB
- C. 4 MB
- D. 16 MB

<details>
<summary>Answer</summary>

**C.** A 4 KB ($2^{12}$ byte) page uses 12 bits for the page offset, leaving $32 - 12 = 20$ bits for the page number.

$$\text{Page table size} = 2^{20} \text{ entries} \times 4\text{ bytes/entry} = 2^{22}\text{ bytes} = 4\text{ MB}$$

A gives the number of entries ($2^{20}$) without multiplying by the 4-byte entry size. B assumes 2-byte entries. D corresponds to a 1 KB page size ($2^{22}$ entries).

Notes: [Page Table Structures](../../../notes/os/virtual-memory/page-table-structures.md)

</details>

### Question 5

An OS designer wants a single system-wide page table whose size grows with physical memory rather than with each process's virtual address space. Which page table structure should they choose, and which field lets it distinguish identical virtual page numbers belonging to different processes?

- A. Inverted page table; process ID
- B. Hierarchical page table; process ID
- C. Inverted page table; modified bit
- D. Single-level page table stored in virtual memory; chain pointer

<details>
<summary>Answer</summary>

**A.** An inverted page table has one entry per physical frame for the whole system, so its size scales with physical memory regardless of how many processes run. Because different processes can reuse the same virtual page number, each entry must store the process ID (along with the page number, control bits and a chain pointer for hash collisions).

A hierarchical page table still has one table hierarchy per process and grows with the virtual address space. The modified bit only tracks writes, and a chain pointer resolves hash collisions rather than identifying the owning process.

Notes: [Page Table Structures](../../../notes/os/virtual-memory/page-table-structures.md)

</details>

### Question 6

Consider the reference string `7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3` with 3 frames. How many page faults occur under FIFO, LRU and Optimal respectively?

- A. 10, 9, 7
- B. 9, 10, 7
- C. 10, 8, 7
- D. 10, 9, 6

<details>
<summary>Answer</summary>

**A.**

**FIFO** (10 faults — evict the oldest loaded page):

| Reference | 7 | 0 | 1 | 2 | 0 | 3 | 0 | 4 | 2 | 3 | 0 | 3 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Frame 1 | 7 | 7 | 7 | 2 | 2 | 2 | 2 | 4 | 4 | 4 | 0 | 0 |
| Frame 2 | | 0 | 0 | 0 | 0 | 3 | 3 | 3 | 2 | 2 | 2 | 2 |
| Frame 3 | | | 1 | 1 | 1 | 1 | 0 | 0 | 0 | 3 | 3 | 3 |
| Result | F | F | F | F | H | F | F | F | F | F | F | H |

**LRU** (9 faults — evict the least recently used page):

| Reference | 7 | 0 | 1 | 2 | 0 | 3 | 0 | 4 | 2 | 3 | 0 | 3 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Frame 1 | 7 | 7 | 7 | 2 | 2 | 2 | 2 | 4 | 4 | 4 | 0 | 0 |
| Frame 2 | | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 3 | 3 |
| Frame 3 | | | 1 | 1 | 1 | 3 | 3 | 3 | 2 | 2 | 2 | 2 |
| Result | F | F | F | F | H | F | H | F | F | F | F | H |

**Optimal** (7 faults — evict the page used furthest in the future):

| Reference | 7 | 0 | 1 | 2 | 0 | 3 | 0 | 4 | 2 | 3 | 0 | 3 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Frame 1 | 7 | 7 | 7 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 0 | 0 |
| Frame 2 | | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 4 | 4 | 4 | 4 |
| Frame 3 | | | 1 | 1 | 1 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| Result | F | F | F | F | H | F | H | F | H | H | F | H |

At reference `0` (index 7), LRU refreshes page `0` so it stays a hit until later, saving 1 fault compared with FIFO. Optimal avoids faulting on `2` and `3` at indices 9 and 10 by evicting `0` at index 8.

Notes: [Page Replacement Algorithms](../../../notes/os/virtual-memory/page-replacement.md)

</details>

### Question 7

Which statement correctly describes Belady's anomaly?

- A. Under LRU, adding more frames can increase page faults when the reference string repeats
- B. Under FIFO, adding more frames can increase page faults; LRU and Optimal avoid this because they are stack algorithms
- C. Under Optimal, adding more frames always reduces page faults, even after all pages fit in memory
- D. It occurs whenever global replacement lets one process take frames from another

<details>
<summary>Answer</summary>

**B.** Belady's anomaly is the counterintuitive result where giving a process more frames under FIFO can produce more page faults (for example, `1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5` causes 9 faults with 3 frames and 10 with 4). LRU and Optimal are stack algorithms, so the set of pages held with $n$ frames is always a subset of those held with $n + 1$ frames, preventing the anomaly.

C is false because once all pages fit, faults cannot drop below the initial compulsory faults. D describes frame stealing and thrashing, not Belady's anomaly.

Notes: [Page Replacement Algorithms](../../../notes/os/virtual-memory/page-replacement.md)

</details>

### Question 8

A system uses the Clock page replacement algorithm with 3 frames arranged as a circular buffer:

- Frame 1: page `A` (use bit = 1)
- Frame 2: page `B` (use bit = 1)
- Frame 3: page `C` (use bit = 1)

The clock pointer currently points to **Frame 2**. A page fault occurs for page `D`. Which page is replaced, and what are the use bits of all three frames immediately afterward?

- A. `B` is replaced; use bits are `A: 0, D: 1, C: 0`
- B. `B` is replaced; use bits are `A: 1, D: 1, C: 1`
- C. `A` is replaced; use bits are `D: 1, B: 0, C: 0`
- D. `C` is replaced; use bits are `A: 0, B: 0, D: 1`

<details>
<summary>Answer</summary>

**A.** Because all frames have a use bit of 1, the pointer makes one full sweep resetting every use bit to 0:

1. Frame 2 (`B`): reset 1 → 0, advance to Frame 3.
2. Frame 3 (`C`): reset 1 → 0, advance to Frame 1.
3. Frame 1 (`A`): reset 1 → 0, advance to Frame 2.
4. Frame 2 (`B`): use bit is now 0, so replace `B` with `D`, set `D`'s use bit to 1, and move the pointer to Frame 3.

B forgets to clear the use bits during the scan. C and D pick the wrong starting frame.

Notes: [Page Replacement Algorithms](../../../notes/os/virtual-memory/page-replacement.md)

</details>

### Question 9

In a combined segmentation and paging system, where are the present (`P`) and modified (`M`) bits stored, and what does the segment table entry's base field point to?

- A. `P` and `M` are in the segment table entry; the base points to the segment's physical address
- B. `P` and `M` are in the page table entry; the base points to the first frame of the segment
- C. `P` and `M` are in the page table entry; the base points to the segment's page table
- D. `P` and `M` are in both tables; the base points to the global inverted page table

<details>
<summary>Answer</summary>

**C.** In combined segmentation and paging, individual *pages* (not whole segments) are loaded into and replaced from memory frames, so `P` and `M` live in the page table entry. The segment table entry's base locates that segment's page table.

A describes pure segmentation. B confuses the segment's page table with the segment's data frames.

Notes: [Virtual Memory Segmentation and Segmentation with Paging](../../../notes/os/virtual-memory/segmentation-with-paging.md)

</details>

### Question 10

A process produces the following page reference sequence:

`2, 6, 1, 5, 7, 7, 7, 7, 5, 1, 6`

With a working set window of $\Delta = 4$, what are the working sets $W(8, 4)$ and $W(11, 4)$ (where $t = 1$ is the first reference, page `2`)?

- A. `{7}` and `{1, 5, 6, 7}`
- B. `{5, 7}` and `{1, 5, 6, 7}`
- C. `{7}` and `{1, 5, 6}`
- D. `{7, 7, 7, 7}` and `{1, 5, 6, 7}`

<details>
<summary>Answer</summary>

**A.** $W(t, \Delta)$ is the set of distinct pages referenced in the last $\Delta$ virtual time units ending at $t$.

- At $t = 8$, references 5–8 are `7, 7, 7, 7`, so $W(8, 4) = \{7\}$.
- At $t = 11$, references 8–11 are `7, 5, 1, 6`, so $W(11, 4) = \{1, 5, 6, 7\}$.

B includes 5 references (4–8) at $t = 8$. C includes only 3 references (9–11) at $t = 11$. D forgets that a working set contains *distinct* pages, not duplicates.

Notes: [Resident Set Management and the Working Set](../../../notes/os/virtual-memory/resident-set-and-working-set.md)

</details>

### Question 11

Under the Page Fault Frequency (PFF) algorithm with threshold $F$, a process suffers a page fault. The virtual time elapsed since its previous page fault is **greater than** $F$. What does the OS do?

- A. Adds a new frame to the process's resident set
- B. Discards all pages with use bit 0, shrinking the resident set, and resets the remaining use bits to 0
- C. Keeps the resident set size fixed and replaces the oldest page using FIFO
- D. Suspends the process immediately and swaps it out to disk

<details>
<summary>Answer</summary>

**B.** Faults are occurring far apart (interval $\ge F$), meaning the process likely has more frames than it currently needs. PFF discards pages whose use bit is 0 to shrink the resident set, and resets the remaining pages' use bits to 0 for the next interval.

A is what PFF does when the time between faults is *less than* $F$ (faults are coming too close together).

Notes: [Resident Set Management and the Working Set](../../../notes/os/virtual-memory/resident-set-and-working-set.md)

</details>

### Question 12

A server's CPU utilization suddenly drops from 85% to 12%, while the queue for the paging device grows very long. Which action will make the situation **worse**?

- A. Increasing the degree of multiprogramming by admitting more processes
- B. Switching from global to local page replacement
- C. Reducing the degree of multiprogramming by suspending a process
- D. Using the working set strategy to keep total working sets within available frames

<details>
<summary>Answer</summary>

**A.** High paging disk activity alongside plunging CPU utilization indicates thrashing. Admitting more processes steals frames from already-running processes, triggering even more page faults and making thrashing worse.

B, C and D are all standard ways to prevent or recover from thrashing.

Notes: [Thrashing and Load Control](../../../notes/os/virtual-memory/thrashing-and-load-control.md)

</details>

## Part B: Interview questions

Answer each one aloud in about two minutes before you open the answer. Give yourself one mark per point covered.

### Question 13

A production server uses global page replacement and admits new processes whenever CPU utilization drops. Suddenly CPU utilization falls to near zero while paging disk activity spikes. Explain what is happening and how you would prevent it.

<details>
<summary>Marking points</summary>

1. **Diagnosis:** the system is thrashing — processes spend far more time paging (swapping pages in and out) than executing instructions.
2. **Feedback loop:** with global replacement, a faulting process steals frames from other processes. Those processes then fault and queue for the paging device, emptying the ready queue. CPU utilization falls, and the scheduler admits even more processes, intensifying the thrashing.
3. **Why low CPU utilization misleads:** low utilization can mean either too few processes or thrashing. High paging disk activity distinguishes thrashing from underloading.
4. **Prevention:** switch to local replacement so one process cannot steal frames from others, use the working set strategy or PFF to adjust resident sets, and reduce the degree of multiprogramming when total working sets exceed available frames.

**Likely follow-up:** "What goes wrong if the multiprogramming level is too *low* instead?" All resident processes may block on I/O at the same time, leaving the CPU idle and forcing the OS to swap other processes in.

</details>

### Question 14

A colleague says: "A TLB miss is the same as a page fault, so raising our TLB hit ratio from 90% to 99% will eliminate page faults." Correct their misunderstanding and explain how both affect effective memory access time (EMAT).

<details>
<summary>Marking points</summary>

1. **Separate concepts:** a TLB miss means the page table entry is not in the TLB cache. The page itself may still be in main memory, so no disk I/O occurs.
2. **Two distinct ratios:** the TLB hit ratio measures how often a page table entry is found in the TLB; the page hit ratio measures how often the referenced page is in main memory.
3. **Impact on EMAT:** a TLB miss adds an extra main memory lookup (or two in a two-level page table), whereas a page fault incurs disk service time $s$, which is orders of magnitude larger than memory access time $m$.
4. **Practical takeaway:** even a tiny page fault rate dominates EMAT. Improving the TLB hit ratio speeds up address translation for resident pages but does not eliminate page faults.

**Likely follow-up:** "In a two-level page table without a TLB, how many memory accesses does one data reference require?" Three: outer page table, inner page table, then the data itself.

</details>

### Question 15

You are designing the virtual memory system for a new OS. How does choosing a smaller versus larger page size affect internal fragmentation, page table size, disk I/O and page fault rate? How would you keep page table memory overhead manageable for a very large virtual address space?

<details>
<summary>Marking points</summary>

1. **Smaller pages:** reduce internal fragmentation, but increase the number of pages per process and therefore make page tables larger.
2. **Larger pages:** suit rotational secondary storage for more efficient block transfers, but waste more memory to internal fragmentation.
3. **Page fault rate:** very large page tables may themselves be paged out, risking two faults per reference (one for the page table, one for the page). As page size grows toward the entire process size, the page fault rate falls toward zero.
4. **Managing large page tables:** use a hierarchical (multilevel) page table so inner tables for unused regions do not exist and tables can be paged, or use an inverted page table with one entry per physical frame shared across the whole system.

**Likely follow-up:** "Does a hierarchical page table reduce the maximum number of page table entries?" No. It has the same number of possible entries as a single-level table, but saves memory because inner tables for unused address ranges are omitted and others can be paged out.

</details>

## Scoring

Part A is worth 12 marks and Part B is worth 12 marks.

| Score | Suggested next step |
| --- | --- |
| 20–24 | Move on to harder problems |
| 14–19 | Reread the notes linked from the questions you missed |
| Below 14 | Reread the topic, then redo the worked examples by hand |
