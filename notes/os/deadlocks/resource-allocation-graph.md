---
title: Resource Allocation Graph
subject: os
topic: deadlocks
source: operating systems.pdf
source_pages: [35, 36]
printed_pages: ["7.36", "7.37"]
status: in_review
---

# Resource Allocation Graph

A deadlock is described in terms of a directed graph called a system **resource allocation graph (RAG)**. It consists of two sets:

1. The set of vertices, V
2. The set of edges, E

## Vertices

The set of vertices is divided into two categories:

- The set of all active processes in the system, $P = \{P_1, P_2, \ldots, P_n\}$
- The set of all resource types, $R = \{R_1, R_2, \ldots, R_m\}$

## Edges

1. **Request edge**, $P_i \to R_j$: a directed edge from process $P_i$ to resource type $R_j$. It signifies that the $i$th process is requesting one unit of resource type $j$.
2. **Assignment (allocation) edge**, $R_i \to P_j$: a directed edge from resource $R_i$ to process $P_j$. It signifies that one unit of the $i$th resource is held by process $j$.

## Notation

We denote a process by a circle and each resource by a rectangle.

![A process is a circle, a resource type with four instances is a square with four small boxes, a request edge points to the resource, and an assignment edge points from an instance to the process](./assets/rag-notation.svg)

If there is more than one instance of a resource type, the instances are denoted by dots:

![A resource type R with two instances, each assigned by an outgoing edge](./assets/resource-with-multiple-instances.svg)

## Example: RAG with deadlock

![RAG with processes P1 to P3 and resources R1 to R4, containing cycles](./assets/rag-with-deadlock.svg)

Edges in the figure:

- Requests: P1 → R1, P2 → R2, P3 → R3
- Assignments: R1 → P2, R2 → P3, R3 → P1, R3 → P2

> **[Added]** There are two cycles: P1 → R1 → P2 → R2 → P3 → R3 → P1, and P2 → R2 → P3 → R3 → P2. Every process is waiting and no instance they need is free, so all three are deadlocked.

## Example: RAG with a cycle but no deadlock

![RAG with processes P1 to P4 and resources R1 and R3, each with two instances, containing one cycle](./assets/rag-with-cycle-but-no-deadlock.svg)

Edges in the figure:

- Requests: P1 → R1, P3 → R3
- Assignments: R1 → P2, R1 → P3, R3 → P1, R3 → P4

> **[Added]** The cycle is P1 → R1 → P3 → R3 → P1. There is no deadlock because P2 and P4 are not waiting. When P4 releases its instance of R3, P3 can proceed, and the cycle is broken.
>
> **[Corrected]** The figure draws P4 as a rectangle. It is a process and should be a circle.

## Cycles and deadlock

1. If the graph contains no cycles, then there is no deadlock.
2. If the graph contains a cycle:
   - If there is only one instance per resource type, then deadlock occurs.
   - If there are several instances per resource type, deadlock may occur.

> **[Corrected]** The source also states "No deadlock implies acyclic RAG". This is false, and its own next sentence says that cycles can be there even if there is no deadlock. Only the reverse holds: an acyclic RAG implies no deadlock.

## Key facts

- A request edge goes from process to resource. An assignment edge goes from resource to process.
- No cycle means no deadlock.
- A cycle guarantees deadlock only when each resource type has a single instance.

## Commonly confused

- **Necessary and sufficient:** a cycle is always necessary for deadlock. It is sufficient only with single-instance resources.

## Prerequisites

- [Deadlock Basics and Necessary Conditions](./deadlock-basics.md)
