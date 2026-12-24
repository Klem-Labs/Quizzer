# File Systems Quiz: Medium

Interview preparation quiz based on the [file systems notes](../../../notes/os/file-systems/).

- **Part A:** 12 multiple-choice questions, one correct option each, 1 mark each.
- **Part B:** 3 interview questions to answer aloud, 4 marks each.
- **Suggested time:** 35 minutes. Keep paper ready for inode, bitmap, and blocking calculations.

Unless a question says otherwise, use binary units (1 kB = 1024 bytes, 1 MB = 1024 kB, 1 GB = 1024 MB).

## Part A: Multiple choice

### Question 1

In the layered file system architecture, which layer is responsible for starting and terminating file I/O, selecting the device, and scheduling disk access to optimize performance?

- A. Device drivers
- B. Basic file system
- C. Basic I/O supervisor
- D. Logical I/O

<details>
<summary>Answer</summary>

**C.** The basic I/O supervisor is part of the OS. It initiates and terminates file I/O, maintains control structures, selects the device, and schedules access to optimize performance.

The basic file system is the commonly confused neighbour: it exchanges, places, and buffers blocks in main memory, but does not schedule device access. Device drivers communicate directly with peripheral hardware, and logical I/O works with records rather than physical devices.

Notes: [File Management Systems and Architecture](../../../notes/os/file-systems/file-system-architecture.md)

</details>

### Question 2

A direct access file contains fixed-size 64-byte records. The first record is numbered record 1, and bytes within the file are numbered starting from 0. What is the logical byte location of the first byte of record 15?

- A. 896
- B. 897
- C. 960
- D. 961

<details>
<summary>Answer</summary>

**A.** Because records are numbered from 1, there are 14 complete records before record 15:

14 × 64 = 896

Because bytes are numbered from 0, the first byte of record 15 is at offset **896**.

B (897) is the answer if bytes are also numbered starting from 1. C (960) is 15 × 64, which is the offset of record 16 (or the byte right after record 15). D adds 1 to that mistake.

Notes: [File Concepts](../../../notes/os/file-systems/file-concepts.md)

</details>

### Question 3

An application needs fast lookup of individual variable-length records using several different key fields. Timeliness is critical, and the file is rarely processed sequentially from start to finish. Which file organization fits best?

- A. Sequential file
- B. Indexed sequential file
- C. Indexed file
- D. Pile

<details>
<summary>Answer</summary>

**C.** An indexed file drops sequential ordering, supports variable-length records, and maintains multiple indexes on different key fields (exhaustive or partial) for timely access to single records.

An indexed sequential file keeps fixed-length records in key order and indexes a single key, which suits mixed batch and single-record workloads. A sequential file is for batch processing in key order, and a pile has no index or structure and requires an exhaustive search.

Notes: [File Organization](../../../notes/os/file-systems/file-organization.md)

</details>

### Question 4

In a multi-user system, Alice and Bob can both create a file named `notes.txt` without colliding. However, when Alice tries to create a second file named `notes.txt` for a different project, the system rejects it. Which directory structure is this system using?

- A. Single-level directory
- B. Two-level directory
- C. Tree-structured directory
- D. Root-only flat directory

<details>
<summary>Answer</summary>

**B.** A two-level directory has a master directory with one directory per user. It resolves naming conflicts *between* users, but each user's directory is still a simple flat list, so one user cannot have two files with the same name.

A single-level directory (and a flat root-only directory) would reject Bob's `notes.txt` as well. A tree-structured directory allows Alice to create subdirectories and store two files named `notes.txt` in different directories.

Notes: [File Directories and File Sharing](../../../notes/os/file-systems/directories.md)

</details>

### Question 5

A sequential file stores 100 fixed-length records of 150 bytes each using fixed blocking with a block size of 1024 bytes. How much space is wasted inside each full block, and how many blocks are needed to store all 100 records?

- A. 124 bytes and 15 blocks
- B. 124 bytes and 17 blocks
- C. 100 bytes and 17 blocks
- D. 150 bytes and 16 blocks

<details>
<summary>Answer</summary>

**B.** Under fixed blocking, each block holds an integral number of records:

- Records per block = ⌊1024 / 150⌋ = 6
- Bytes used per full block = 6 × 150 = 900 bytes
- Waste per full block = 1024 − 900 = **124 bytes**
- Blocks needed for 100 records = ⌈100 / 6⌉ = **17 blocks** (16 full blocks hold 96 records, and the 17th block holds the remaining 4 records)

A (15 blocks) ignores blocking waste and computes ⌈15,000 / 1024⌉ = 15. C miscalculates the remainder inside each block. D gets the record count per block wrong.

Notes: [Record Blocking](../../../notes/os/file-systems/record-blocking.md)

</details>

### Question 6

A system stores variable-length records whose sizes occasionally exceed the disk block size. Which blocking method handles this while eliminating wasted space inside blocks, and what is its main cost?

- A. Fixed blocking; it requires compaction when records shrink
- B. Variable-length unspanned blocking; it wastes space in most blocks
- C. Variable-length spanned blocking; a record split across two blocks requires two I/O operations
- D. Variable-length spanned blocking; it limits every record to at most one block

<details>
<summary>Answer</summary>

**C.** Variable-length spanned blocking packs records back-to-back with no unused space inside blocks and allows records to span across block boundaries, removing the block-size limit on record length. The trade-off is that reading or writing a spanned record requires multiple I/O operations (two I/O operations when it spans two blocks).

Both fixed blocking and variable-length unspanned blocking limit records to the size of a single block and leave wasted space inside blocks. D states the opposite of how spanned blocking works.

Notes: [Record Blocking](../../../notes/os/file-systems/record-blocking.md)

</details>

### Question 7

A file system uses linked (chained) allocation with 512-byte blocks. Each block reserves 4 bytes for the pointer to the next block. What is the usable data per block, and what is the minimum number of blocks needed to store a 12,800-byte file?

- A. 512 bytes and 25 blocks
- B. 508 bytes and 25 blocks
- C. 512 bytes and 26 blocks
- D. 508 bytes and 26 blocks

<details>
<summary>Answer</summary>

**D.** Because each block holds a 4-byte link pointer:

- Usable data per block = 512 − 4 = **508 bytes**
- Minimum blocks needed = ⌈12,800 / 508⌉ = ⌈25.197⌉ = **26 blocks** (25 blocks hold only 25 × 508 = 12,700 bytes, leaving 100 bytes for block 26)

A divides 12,800 by 512 exactly and gets 25 blocks, forgetting the pointer overhead inside every block. B computes the usable space correctly but forgets to recalculate the block count using 508.

Notes: [File Allocation](../../../notes/os/file-systems/file-allocation.md)

</details>

### Question 8

A 64 GB disk is divided into 4 kB blocks and uses a bit table (bitmap) with 1 bit per block to track free space. How much memory is required to hold the bitmap?

- A. 256 kB
- B. 2 MB
- C. 4 MB
- D. 16 MB

<details>
<summary>Answer</summary>

**B.** Using the bitmap size formula:

$$\frac{\text{Disk size (in bytes)}}{8 \times \text{block size}} = \frac{64 \times 2^{30}}{8 \times 4 \times 2^{10}} = \frac{2^{36}}{2^{3} \times 2^{12}} = 2^{21}\text{ bytes} = \mathbf{2\text{ MB}}$$

Equivalently, the disk has 2³⁶ / 2¹² = 2²⁴ blocks, which needs 2²⁴ bits = 2²⁴ / 8 = 2²¹ bytes = 2 MB.

D (16 MB) is the number of *blocks* in millions (2²⁴ bytes) — what you get if you forget to divide by 8 bits per byte. C (4 MB) corresponds to a 2 kB block size. A (256 kB) divides by 8 once too often.

Notes: [Free Space Management and Volumes](../../../notes/os/file-systems/free-space-management.md)

</details>

### Question 9

A UNIX-like file system uses 2 kB blocks and 4-byte block addresses. Each i-node contains 10 direct pointers, 1 single indirect pointer, and 1 double indirect pointer (no triple indirect pointer). What is the maximum file size?

- A. 128 MB + 532 kB
- B. 512 MB
- C. 513 MB + 20 kB
- D. 513 MB + 512 kB

<details>
<summary>Answer</summary>

**C.** First find how many block addresses fit in one pointer block:

- Addresses per block = 2048 / 4 = 512 = 2⁹

Now sum the data blocks reachable from each level:

| Level | Data blocks | Size |
| --- | --- | --- |
| Direct | 10 | 20 kB |
| Single indirect | 512 | 1024 kB = 1 MB |
| Double indirect | 512 × 512 = 262,144 | 524,288 kB = 512 MB |

Total = 512 MB + 1 MB + 20 kB = **513 MB + 20 kB** (262,666 blocks).

A uses 8-byte addresses (256 pointers per block) instead of 4-byte addresses: (10 + 256 + 256²) × 2 kB = 128 MB + 532 kB. B counts only the double indirect blocks and omits the direct and single indirect levels.

Notes: [UNIX I-Nodes](../../../notes/os/file-systems/unix-inodes.md)

</details>

### Question 10

A FreeBSD-style file system uses 4 kB blocks and 64-bit (8-byte) block addresses, so each pointer block holds 512 addresses. The i-node (12 direct, 1 single indirect, 1 double indirect, and 1 triple indirect pointer) is **already in memory**. A process reads 1 byte at offset 100,000 (bytes numbered from 0). How many disk block accesses are needed?

- A. 1
- B. 2
- C. 3
- D. 4

<details>
<summary>Answer</summary>

**B.** Find which logical block of the file contains byte offset 100,000:

$$\lfloor 100{,}000 / 4096 \rfloor = 24$$

(Block 24 covers bytes 98,304 to 102,399.)

- Direct pointers cover blocks 0 to 11 (12 blocks).
- The single indirect block covers blocks 12 to 523 (512 blocks).

Block 24 falls in the single indirect range. Because the i-node is already in memory, reading that byte takes **2 disk accesses**: one to read the single indirect pointer block, and one to read data block 24.

A (1 access) would only be true for blocks 0–11. C (3 accesses) is what you get if you also count reading the i-node from disk or mistakenly place block 24 in the double indirect range. D (4 accesses) is for the triple indirect range.

Notes: [UNIX I-Nodes](../../../notes/os/file-systems/unix-inodes.md)

</details>

### Question 11

A workload creates large files whose maximum sizes are unknown at creation time, and frequently performs random reads into the middle of those files. Which file allocation method best fits this workload?

- A. Contiguous allocation
- B. Linked (chained) allocation
- C. Indexed allocation with fixed-size blocks
- D. Preallocated contiguous extents

<details>
<summary>Answer</summary>

**C.** Indexed allocation with fixed-size blocks grows dynamically without knowing the file's maximum size in advance, avoids external fragmentation, and supports fast direct (random) access through the index block.

Contiguous allocation and preallocated extents (A and D) require knowing the maximum size up front and suffer from external fragmentation, needing compaction. Linked allocation (B) grows dynamically without external fragmentation, but random access is slow because the OS must follow the chain from the start.

Notes: [File Allocation](../../../notes/os/file-systems/file-allocation.md)

</details>

### Question 12

Immediately after formatting a volume with NTFS, which of the following lists the four volume regions in order, and what is a key capability NTFS adds over FAT?

- A. Master file table, partition boot sector, system files, file area; supports file-system recovery on large disks
- B. Partition boot sector, master file table, system files, file area; supports file-system recovery and permissions on individual files
- C. Partition boot sector, system files, master file table, file area; eliminates the need for directory metadata
- D. Boot loader, FAT table, system files, file area; stores all file attributes in linked data blocks

<details>
<summary>Answer</summary>

**B.** An NTFS volume is laid out in order as:

**Partition boot sector → Master file table (MFT) → System files → File area**

The MFT holds information about every file and folder on the volume. Compared with FAT, NTFS adds file-system recovery on very large hard disks and security features including access control, ownership privileges, and permissions on individual files.

A swaps the first two regions. C swaps the MFT and system files and falsely claims metadata is eliminated. D describes FAT-style structures rather than NTFS.

Notes: [Windows NT File System (NTFS)](../../../notes/os/file-systems/ntfs.md)

</details>

## Part B: Interview questions

Answer each one aloud in about two minutes before you open the answer. Give yourself one mark per point covered.

### Question 13

Compare contiguous, linked (chained), and indexed file allocation. For a general-purpose operating system that must support both large growing files and random access, which would you choose and why?

<details>
<summary>Marking points</summary>

1. **Contiguous:** stores a file in consecutive blocks with a single (start, length) entry. Fast direct access and no pointer overhead, but requires knowing the maximum file size at creation (preallocation) and suffers from external fragmentation needing compaction.
2. **Linked (chained):** allocates individual blocks linked by pointers. No external fragmentation and easy dynamic growth, but poor direct access (must follow the chain), poor locality, and a pointer overhead in every block.
3. **Indexed:** keeps a per-file index of block pointers (or variable-length portions). Supports dynamic growth without preallocation, avoids external fragmentation with fixed-size blocks, and gives fast direct access through the index. Its overhead is an index block per file (an *n*-block file uses *n* + 1 blocks in a simple one-level scheme).
4. **Choice:** indexed allocation (such as UNIX i-nodes with multi-level indirection) is the best fit for a general-purpose OS because it handles unknown growing file sizes and random access cleanly without external fragmentation.

**Likely follow-up:** "How do you avoid wasting a whole index block or overflowing a single index block?" Use small direct pointers inside the file's control structure (e.g. an i-node) for small files, and add single, double, and triple indirect blocks only when a file grows beyond them.

</details>

### Question 14

Explain how a UNIX i-node achieves both fast access to small files and a very large maximum file size without making every i-node huge.

<details>
<summary>Marking points</summary>

1. **Fixed compact layout:** in FreeBSD, the i-node stores only 15 block addresses (120 bytes of 64-bit addresses) alongside file attributes, permissions, timestamps, size, and reference count.
2. **Fast small files:** the first 12 pointers are direct addresses pointing straight to data blocks. If the i-node is in memory, reading a direct block takes only 1 disk access (with 4 kB blocks, that covers files up to 48 kB).
3. **Scaling via indirection:** the remaining 3 pointers are single, double, and triple indirect pointers that point to blocks of addresses only when a file needs them. Small files do not allocate indirect blocks.
4. **Capacity math:** with 4 kB blocks and 8-byte pointers, each indirect block holds 4096 / 8 = 512 addresses. The maximum file size is $(d + k + k^2 + k^3) \times B$: 12 direct (48 kB), 512 single (2 MB), 256 K double (1 GB), and 128 M triple (512 GB) — over 500 GB total.

**Likely follow-up:** "Where is the file name stored if it is not in the i-node?" The directory entry stores the mapping between the file name and the i-node number, which allows multiple directory entries (names) to point to the same i-node. This follow-up goes beyond the notes.

</details>

### Question 15

You are designing a disk-based file system for a multi-user server with variable-length records and mixed workloads. How would you choose between fixed, variable-length spanned, and variable-length unspanned blocking, and which free-space management technique would you pair with it?

<details>
<summary>Marking points</summary>

1. **Why not fixed blocking:** fixed blocking assumes fixed-length records and causes internal fragmentation when record sizes do not divide the block size evenly, so it does not fit variable-length records.
2. **Spanned vs unspanned trade-off:** unspanned blocking caps record size at the block size and wastes space inside most blocks, though each record fits in one I/O. Spanned blocking wastes no space inside blocks and removes the record-size limit, at the cost of extra I/O operations for records that cross block boundaries.
3. **Free-space tracking choice:** a bit table (bitmap) uses 1 bit per block (e.g. only 2 MB for a 64 GB disk with 4 kB blocks), is small, and makes it easy to find either a single free block or a contiguous group of free blocks.
4. **Alternative comparison:** chained free portions have negligible extra space overhead (pointers live in the free portions themselves), but the disk fragments over time and individual block allocation/deletion is slower. A free block list or indexing variable-length portions are other options.

**Likely follow-up:** "If a disk is 99% full, which uses less memory: a bitmap or a free block list?" A bitmap has fixed size proportional to the whole disk, whereas a free block list stores only free block numbers and shrinks as the disk fills up (when nearly empty, the bitmap is usually much smaller). This follow-up goes beyond the notes.

</details>

## Scoring

Part A is worth 12 marks and Part B is worth 12 marks.

| Score | Suggested next step |
| --- | --- |
| 20–24 | Move on to harder problems |
| 14–19 | Reread the notes linked from the questions you missed |
| Below 14 | Reread the topic, then redo the worked examples by hand |
