---
title: B-Trees and B+ Trees
subject: dbms
topic: indexing
source: dbms notes.pdf
source_pages: [88, 89]
printed_pages: ["4.89", "4.90"]
status: in_review
---

# B-Trees and B+ Trees

A **B-tree** is a balanced tree data structure used for external memory. It is a commonly used index structure that adapts well to insertions and deletions.

> **[Corrected]** The source prints "B⁻ tree". The name is B-tree, with a hyphen, and there is no separate "B minus tree".

## Structure

1. Each node corresponds to a block of data.
2. A node holds at most $n$ keys and $n + 1$ pointers. The **branching factor** is $n + 1$.
3. Each node except the root has at least $n/2$ keys, so it is at least half full.
4. All the paths from the root to the leaf nodes have the same length, so all leaves are at the same level. Every search then takes about the same number of disk accesses.

A **B+ tree** is a variant of the B-tree in which data is stored only in the leaves, and the leaves form a sorted linked list.

![Node with keys 30, 120 and 240 and four pointers to the key ranges below 30, 30 to 120, 120 to 240, and 240 and above](./assets/b-plus-tree-node.svg)

> **[Corrected]** The figure labels the second range 30 ≤ k ≤ 120. It should be 30 ≤ k < 120, since 120 belongs to the third range.

## B-tree and B+ tree

> **[Corrected]** The source says that they "are one and the same", and in the next sentence that they differ. They are different structures:

| | B-tree | B+ tree |
| --- | --- | --- |
| Data pointers | In all nodes | Only in the leaves |
| Keys of inner nodes | Appear once | Repeated in the leaves |
| Leaves linked | **[Added]** No | Yes, so data can be read in sorted order |
| Height for the same data | Higher or equal | Lower or equal, because inner nodes hold more keys |
| **[Added]** Search can end | At any level | Only at a leaf |
| **[Added]** Range queries | Slower | Faster |

The usual data structure for an index is the B+ tree. Every modern DBMS contains some variant of B-trees, in addition to other index structures.

## Insertion into a B+ tree

**Overflow in a leaf node:** split the leaf. The first $j = \lceil (p_{leaf} + 1)/2 \rceil$ entries are kept in the original node, and the remaining ones move to a new leaf. The $j$th value is **replicated** in the parent, and a pointer to the new leaf is added.

**Overflow in an internal node:** split the node. The entries up to pointer $P_j$, where $j = \lfloor (p + 1)/2 \rfloor$, are kept in the original node, and the remaining ones move to a new internal node. The $j$th value is **moved** to the parent, without replication.

Here $p_{leaf}$ is the maximum number of entries in a leaf and $p$ is the maximum number of pointers in an internal node.

### Worked example

Insert 8, 5, 1, 7, 3, 12 with $p_{leaf} = 2$ and $p = 3$.

> **[Added]** In this example and the next, a key equal to a separator is in the left subtree. The node figure above uses the other convention, in which it is on the right. Both are in use.

**Insert 8 and 5:** the root is a single leaf, [5, 8].

**Insert 1:** overflow. The leaf 1, 5, 8 is split into [1, 5] and [8], and 5 is replicated in a new root.

![Root 5 with leaves 1, 5 and 8](./assets/insert-1.svg)

**Insert 7:** it fits in the second leaf.

![Root 5 with leaves 1, 5 and 7, 8](./assets/insert-7.svg)

**Insert 3:** overflow. The leaf 1, 3, 5 is split into [1, 3] and [5], and 3 is replicated in the root.

![Root 3, 5 with leaves 1, 3 and 5 and 7, 8](./assets/insert-3.svg)

**Insert 12:** overflow. The leaf 7, 8, 12 is split into [7, 8] and [12], and 8 is replicated in the parent. The parent 3, 5, 8 then overflows, so 5 is moved up to a new root. The tree gains a level.

![Root 5 with internal nodes 3 and 8, and leaves 1, 3 and 5 and 7, 8 and 12](./assets/insert-12.svg)

> **[Corrected]** The source draws the second internal node as 7, 8. It has only two children, so it holds the single key 8.

## Deletion from a B+ tree

If a node has too few entries after a deletion (**underflow**), it is redistributed with a sibling. If that is not possible, it is merged with a sibling, and the parent may then underflow as well.

### Worked example

Delete 5, 12 and 9 from this tree:

![Root 7, internal nodes 1, 6 and 9, and leaves 1 and 5, 6 and 7 and 8, 9 and 12](./assets/delete-start.svg)

**Delete 5:** the leaf still has the entry 6, so nothing else changes.

![The leaf 5, 6 now holds 6](./assets/delete-5.svg)

**Delete 12:** underflow. The empty leaf takes 9 from its left sibling, and the separator changes from 9 to 8.

![Internal node 8 with leaves 8 and 9](./assets/delete-12.svg)

**Delete 9:** underflow. The leaf is merged with its left sibling [8]. The parent then has only one child, so the internal nodes are redistributed: 6 moves up to the root and 7 moves down.

![Root 6 with internal nodes 1 and 7, and leaves 1, 6, 7 and 8](./assets/delete-9.svg)

## Height and cost

- The time complexity of a search is $O(\log n)$, where $n$ is the number of entries.
- If a B-tree has order $d$, each node except the root has at least $d/2$ children, so the depth is at most $\log_{d/2}(\text{size}) + 1$.
- In the worst case, $d - 1$ comparisons are needed in each node, using linear search.

**[Added] Finding the order:** the order $p$ of an internal node of a B+ tree is the largest $p$ that satisfies

$$p \times P + (p - 1) \times V \leq B$$

where $P$ is the block pointer size, $V$ the key size and $B$ the block size. For $B = 512$, $V = 9$ and $P = 6$: $15p \leq 521$, so $p = 34$.

## Advantages and disadvantages

1. B-trees are better than binary search trees if the data is in external memory. They have a higher branching factor, so they have fewer levels and need fewer disk accesses, although each level takes more comparisons.
2. Binary trees can degenerate to a linear list. B-trees are balanced, so this is not possible.
3. A B+ tree reorganizes itself with small, local changes during insertions and deletions. The entire file need not be reorganized to maintain performance.
4. Nodes usually have some space left for new entries.
5. B+ trees can be used as dynamic multilevel indexes.
6. The disadvantages of a B+ tree are the extra insertion and deletion overhead and the space overhead.

## Key facts

- All leaves of a B-tree or B+ tree are at the same level.
- A leaf split copies a key up. An internal split moves a key up.
- The tree grows in height only when the root splits.

## Commonly confused

- **Replicated and moved keys:** a leaf keeps its copy of the key, because all data stays in the leaves of a B+ tree.
- **[Added] Definitions of order:** some texts define it as the maximum number of children, others as the maximum or minimum number of keys. Check the definition used in a question.

## Prerequisites

- [Single-level Ordered Indexes](./single-level-ordered-indexes.md)
