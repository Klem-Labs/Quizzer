---
title: Serializability
subject: dbms
topic: serializability
source: dbms notes.pdf
source_pages: [70, 72, 73]
printed_pages: ["4.71", "4.73", "4.74"]
status: in_review
---

# Serializability

Serializability is accepted as the criterion for correctness of the interleaved execution of a set of transactions. A schedule is **serializable** if and only if it is equivalent to some serial schedule of the same transactions.

If an interleaved schedule I is equivalent to a serial schedule S, then S is said to be a **serialization** of I. For any two transactions A and B in a serializable schedule, either A logically precedes B or B logically precedes A. That is, the effect must be as if one of them really did execute before the other.

## Equivalence of schedules

There are three ways to define equivalence.

### Result equivalence

Two schedules are **result equivalent** if they produce the same final state of the database. This may happen by accident.

| S1 | S2 |
| --- | --- |
| read_item(X) | read_item(X) |
| X = X + 20 | X = X * 1.1 |
| write_item(X) | write_item(X) |

For the initial value X = 200, both produce 220. For other initial values they differ, so S1 and S2 are not equivalent in general. For schedules to be equivalent, the operations applied to each data item should be applied in the same order in both schedules. The other two definitions follow this idea.

### Conflict equivalence

Two schedules are **conflict equivalent** if the order of any two conflicting operations is the same in both.

| Pair | Order in one schedule | Order in the other | Effect |
| --- | --- | --- | --- |
| S1 and S2 | r1(X), w2(X) | w2(X), r1(X) | r1(X) can read a different value |
| S3 and S4 | w1(X), w2(X) | w2(X), w1(X) | The next r(X) can read a different value |

Neither pair is conflict equivalent.

A schedule is **conflict serializable** if it is conflict equivalent to a serial schedule.

### View equivalence

View equivalence is less restrictive than conflict equivalence. Schedules S and S′ are **view equivalent** if:

1. The same set of transactions participates in S and S′, with the same operations.
2. If ri(X) reads a value written by wj(X) in S, then ri(X) also reads the value written by wj(X) in S′. **[Added]** If it reads the initial value in S, it also does so in S′.
3. If wk(Y) is the last operation to write Y in S, it is also the last operation to write Y in S′.

> **[Corrected]** In condition 2, the source assigns ri(X) in S′ to Tj. It belongs to Ti.

As long as each read operation reads the result of the same write operation in both schedules, the writes of each transaction must produce the same results. The reads are said to see the same view.

A schedule is **view serializable** if it is view equivalent to a serial schedule. All conflict serializable schedules are view serializable, but the reverse is not true.

> **[Added]** A schedule that is view serializable but not conflict serializable always contains a **blind write**, a write of an item that the transaction has not read. Testing for view serializability is NP-complete.

## Testing for conflict serializability

The test builds a **precedence graph** (serialization graph), a directed graph G(N, E) with one node for each transaction.

1. For each transaction Ti in schedule S, create a node Ti.
2. If Tj reads X after Ti writes X, create an edge Ti → Tj (WR).
3. If Tj writes X after Ti reads X, create an edge Ti → Tj (RW).
4. If Tj writes X after Ti writes X, create an edge Ti → Tj (WW).
5. S is conflict serializable if and only if the graph contains no cycles.

**[Added]** If there is no cycle, any topological order of the graph gives an equivalent serial schedule.

### Worked example

Check whether this schedule is conflict serializable:

| T1 | T2 | T3 |
| --- | --- | --- |
| R1(X) | | |
| | W2(X) | |
| | | R3(X) |
| W1(X) | | |
| | | W3(X) |
| R1(X) | | |

The edges are:

| Edge | Conflicting operations |
| --- | --- |
| T1 → T2 | R1, W2 (RW) |
| T2 → T1 | W2, W1 (WW) and W2, second R1 (WR) |
| T2 → T3 | W2, R3 (WR) and W2, W3 (WW) |
| T3 → T1 | R3, W1 (RW) and W3, second R1 (WR) |
| T1 → T3 | R1, W3 (RW) and W1, W3 (WW) |

![Precedence graph with edges in both directions between T1 and T2 and between T1 and T3, and an edge from T2 to T3](./assets/precedence-graph.svg)

The graph has cycles, for example T1 → T2 → T1, so the schedule is not conflict serializable.

> **[Corrected]** The source labels the read-then-write conflicts "WR" and the write-then-read conflicts "RW". The names are the other way round. Its edges are correct.

## Key facts

- Serial ⊂ conflict serializable ⊂ view serializable.
- A schedule is conflict serializable if and only if its precedence graph is acyclic.

## Commonly confused

- **A cycle and view serializability:** a cycle rules out conflict serializability only. The schedule may still be view serializable.

## Prerequisites

- [Schedules and Conflicts](./schedules-and-conflicts.md)
