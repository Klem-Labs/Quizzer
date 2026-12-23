---
title: Deadlock Detection and Recovery
subject: os
topic: deadlocks
source: operating systems.pdf
source_pages: [38, 39]
printed_pages: ["7.39", "7.40"]
status: in_review
---

# Deadlock Detection and Recovery

## Deadlock detection

1. This technique does not limit resource access or restrict process action.
2. Requested resources are granted to processes whenever possible.

Deadlock detection employs an algorithm that tracks circular waiting, and one or more processes are killed so that the deadlock is removed. The system state is examined periodically to determine if a set of processes is deadlocked. A deadlock is resolved by aborting and restarting a process, relinquishing all the resources that the process held.

## Single instance of each resource type: wait-for graph

If every resource in the RAG has only a single instance, then we define a deadlock detection algorithm that uses a variant of the RAG called a **wait-for graph**.

We get this graph from the RAG by removing the nodes of type resource and collapsing the appropriate edges. If the wait-for graph has a cycle, then there is a deadlock in the system.

To detect deadlocks, the system needs to maintain the wait-for graph and to periodically invoke an algorithm that searches it for a cycle. The complexity of this algorithm is $O(n^2)$, where $n$ is the number of vertices in the graph.

### Example

Consider the RAG:

![RAG with processes P1 to P4 and resources R1, R2, R4 and R5](./assets/rag-single-instance.svg)

We draw the wait-for graph by removing all nodes that represent resources and collapsing their edges:

![Wait-for graph: P1 to P2, P2 to P3, P2 to P4, P3 to P4, P4 to P1](./assets/wait-for-graph.svg)

The system is in a deadlock state. It contains two cycles:

- P1 → P2 → P4 → P1
- P1 → P2 → P3 → P4 → P1

> **[Corrected]** Both arrows at P1 are reversed in the source's RAG. For its wait-for graph to be right, the edges must be P1 → R1 (P1 requests R1, held by P2) and R2 → P1 (P1 holds R2, requested by P4). As drawn, R1 would be assigned to two processes although it has one instance. The wait-for graph and the cycles are correct.

## Several instances of a resource type

Consider the Allocation matrix $A$, Request matrix $Q$ ($Q_{ij}$ represents the amount of resource of type $j$ requested by process $i$), Resource vector $R$ and Available vector $V$.

The algorithm proceeds by marking processes that are **not** deadlocked. Initially all processes are unmarked.

1. Mark each process that has a row in the Allocation matrix of all zeros.
2. Initialize a temporary vector $W$ to equal the Available vector.
3. Find an index $i$ such that process $i$ is currently unmarked and the $i$th row of $Q$ is less than or equal to $W$, that is, $Q_{ik} \le W_k$ for $1 \le k \le m$. If no such row is found, terminate the algorithm.
4. If such a row is found, mark process $i$ and add the corresponding row of the allocation matrix to $W$. That is, set $W_k = W_k + A_{ik}$ for $1 \le k \le m$. Return to step 3.

A deadlock exists if and only if there are unmarked processes at the end of the algorithm. Each unmarked process is deadlocked.

### Worked example

Resource vector R = (3, 3, 3). Available vector V = (1, 0, 1).

| Process | Request Q (R1, R2, R3) | Allocation A (R1, R2, R3) |
| --- | --- | --- |
| P1 | 1, 1, 1 | 1, 1, 0 |
| P2 | 1, 0, 0 | 1, 0, 0 |
| P3 | 1, 1, 1 | 0, 1, 1 |
| P4 | 1, 1, 1 | 0, 1, 1 |

Does a deadlock exist in this system?

1. W = (1, 0, 1).
2. The request of P2, (1, 0, 0), is less than or equal to W. So mark P2, and W = (1, 0, 1) + (1, 0, 0) = (2, 0, 1).
3. No other unmarked process has a row of Q that is less than or equal to W. Terminate the algorithm.

Therefore P1, P3 and P4 are in deadlock.

## Advantages of detection

1. Never delays process initiation.
2. Facilitates online handling.

## Disadvantage of detection

1. Inherent pre-emption losses.

## Deadlock recovery

The possible deadlock recovery strategies are as follows:

1. Abort all deadlocked processes.
2. Back up each deadlocked process to some previously defined checkpoint and restart all processes.
3. Successively abort deadlocked processes until deadlock no longer exists.
4. Successively pre-empt resources until deadlock no longer exists.

## Prevention, avoidance and detection compared

| | Prevention | Avoidance | Detection |
| --- | --- | --- | --- |
| Resource allocation | Conservative, undercommits resources | Less restrictive than prevention | Granted whenever possible |
| Needs future requests known | Only when requesting all at once | Yes | No |
| Can deadlock occur | No | No | Yes, and is then removed |

## Key facts

- With single-instance resources, a cycle in the wait-for graph means deadlock.
- With several instances, the processes left unmarked are the deadlocked ones.
- Cycle detection in a wait-for graph takes $O(n^2)$.

## Commonly confused

- **Detection algorithm and safety algorithm:** detection compares the **current requests** (Q) with the available resources. The banker's safety algorithm compares the **maximum remaining needs** (Claim − Allocation).

## Prerequisites

- [Resource Allocation Graph](./resource-allocation-graph.md)
- [Deadlock Avoidance and the Banker's Algorithm](./bankers-algorithm.md)
