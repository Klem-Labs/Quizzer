---
title: Deadlock Avoidance and the Banker's Algorithm
subject: os
topic: deadlocks
source: operating systems.pdf
source_pages: [36, 37, 38]
printed_pages: ["7.37", "7.38", "7.39"]
status: in_review
---

# Deadlock Avoidance and the Banker's Algorithm

## Deadlock avoidance

1. This approach allows the first three necessary conditions of deadlock (mutual exclusion, hold and wait, no pre-emption) but makes judicious choices to assure that the deadlock point is never reached.
2. Deadlock avoidance allows more concurrency than prevention.
3. A decision is made dynamically whether the current resource allocation request will, if granted, potentially lead to a deadlock.
4. It requires knowledge of future process requests.
5. There are two techniques to avoid deadlock:
   - Process initiation denial
   - Resource allocation denial (banker's algorithm)

## Vectors and matrices

Consider a system of $n$ processes and $m$ different types of resources.

| Symbol | Meaning |
| --- | --- |
| $R = (R_1, \ldots, R_m)$ | Total amount of each resource in the system |
| $V = (V_1, \ldots, V_m)$ | Available: total amount of each resource not allocated to any process |
| $C_{ij}$ | Claim: maximum requirement of process $i$ for resource $j$ |
| $A_{ij}$ | Allocation: current allocation to process $i$ of resource $j$ |

$C$ and $A$ are $n \times m$ matrices, with one row per process and one column per resource type.

The following relationships must hold:

1. All resources are either available or allocated:

   $$R_j = V_j + \sum_{i=1}^{n} A_{ij}, \quad \forall j$$

2. No process can claim more than the total amount of resources in the system:

   $$C_{ij} \le R_j, \quad \forall i, j$$

3. No process is allocated more resources of any type than the process originally claimed to need:

   $$A_{ij} \le C_{ij}, \quad \forall i, j$$

## Process initiation denial

In this technique, do not start a process if its demands might lead to deadlock. Start a new process $P_{n+1}$ only if

$$R_j \ge C_{(n+1)j} + \sum_{i=1}^{n} C_{ij}, \quad \forall j$$

That is, a process is only started if the maximum claim of all current processes plus those of the new process can be met.

## Resource allocation denial (banker's algorithm)

Consider a system with a fixed number of processes and a fixed number of resources. At any time, a process may have zero or more resources allocated to it. The **state** of the system reflects the current allocation of resources to processes.

### Safe state

1. When a process requests an available resource, the system must decide if immediate allocation leaves the system in a safe state.
2. A state is safe if the system can allocate resources to each process in some order and still avoid deadlock.
3. More formally, a system is in a safe state if there exists a **safe sequence** of all processes.
4. A sequence of processes $\langle P_1, P_2, \ldots, P_n \rangle$ is a safe sequence for the current allocation state if, for each $P_i$, the resource requests that $P_i$ can still make can be satisfied by the currently available resources plus the resources held by all the $P_j$, with $j < i$.
5. When every such $P_j$ is finished, $P_i$ can obtain the needed resources, complete its designated task, return its allocated resources and terminate.
6. When $P_i$ terminates, $P_{i+1}$ can obtain its needed resources, and so on.
7. If a system is in a safe state, no deadlock occurs.
8. If a system is in an unsafe state, deadlock **may** occur.
9. Avoidance ensures that a system will never enter an unsafe state.

### Safety algorithm

To find out whether or not a system is in a safe state:

1. Let Work and Finish be vectors of length $m$ and $n$. Initialize Work = Available and Finish[i] = false for all i.
2. Find i such that both:
   - Finish[i] = false
   - Need$_i$ ≤ Work, where Need = Claim − Allocation

   If no such i exists, go to step 4.
3. Work = Work + Allocation$_i$; Finish[i] = true. Go to step 2.
4. If Finish[i] = true for all i, then the system is in a safe state; else it is in an unsafe state.

This algorithm takes $O(m \times n^2)$ operations to decide whether a state is safe.

> **[Corrected]** The source prints this algorithm under the heading "Detection Algorithm for Several Instances of a Resource Type". It is the banker's safety algorithm, which is used for avoidance.

### Resource-request algorithm

Let Request$_i$ be the request vector for process $P_i$. If Request$_i$[j] = k, process $P_i$ wants k instances of resource type $R_j$. When a request for resources is made by $P_i$, the following actions are taken:

1. If Request$_i$ ≤ Need$_i$, go to step 2. Else raise an exception (error), as the process has exceeded its maximum claim.
2. If Request$_i$ ≤ Available, go to step 3. Else $P_i$ must wait, since the resources are not available.
3. Have the system pretend to have allocated the requested resources to process $P_i$ by modifying the state as follows:
   - Available = Available − Request$_i$
   - Allocation$_i$ = Allocation$_i$ + Request$_i$
   - Need$_i$ = Need$_i$ − Request$_i$

If the resulting resource allocation is safe, then the transaction is completed and process $P_i$ is allocated its resources. However, if the new state is unsafe, then $P_i$ must wait for Request$_i$ and the old resource allocation state is restored.

## Worked example 1: a safe state

Consider the following state of a system consisting of three processes and two resources, with $R = (5, 3)$ and $V = (2, 1)$. Need is C − A.

| Process | Claim (R1, R2) | Allocation (R1, R2) | Need (R1, R2) |
| --- | --- | --- | --- |
| P1 | 4, 3 | 2, 1 | 2, 2 |
| P2 | 2, 1 | 1, 1 | 1, 0 |
| P3 | 3, 3 | 0, 0 | 3, 3 |

Is this a safe state? Identify whether any one of the three processes can run to completion with the resources available, that is, $C_{ij} - A_{ij} \le V_j, \forall j$.

| Step | Check | V after release |
| --- | --- | --- |
| P2 | (1, 0) ≤ (2, 1) | (2, 1) + (1, 1) = (3, 2) |
| P1 | (2, 2) ≤ (3, 2) | (3, 2) + (2, 1) = (5, 3) |
| P3 | (3, 3) ≤ (5, 3) | (5, 3) + (0, 0) = (5, 3) |

Hence, the state is safe and the safe sequence is ⟨P2, P1, P3⟩.

## Worked example 2: an unsafe state

For the same system, suppose the allocation is now as follows, with $V = (0, 0)$:

| Process | Allocation (R1, R2) | Need (R1, R2) |
| --- | --- | --- |
| P1 | 2, 1 | 2, 2 |
| P2 | 1, 1 | 1, 0 |
| P3 | 2, 1 | 1, 2 |

No process can run to completion, as no process has $C_{ij} - A_{ij} \le V_j, \forall j$. Hence, the system is in an unsafe state.

## Avoidance with claim edges

For resource types with a single instance, the resource allocation graph can be extended with claim edges.

![Left: R1 is assigned to P1 and requested by P2, and both have dotted claim edges to R2. Right: R2 has been assigned to P2, creating a cycle](./assets/claim-edges.svg)

1. The dotted line in the graph represents a **claim edge**, i.e., a process may request that resource sometime in the future.
2. A request can only be granted if it does not result in the formation of a cycle in the graph.
3. If P2 requests R2, we cannot allocate it, since this would create a cycle (right-hand graph).
4. A cycle indicates that the system is in an unsafe state.

## Advantages of deadlock avoidance

1. Not necessary to pre-empt and rollback processes.
2. Less restrictive than deadlock prevention.

## Disadvantages

1. Future resource requirements must be known in advance.
2. Processes can be blocked for long periods.
3. There must be a fixed number of resources for allocation.

## Key facts

- Need = Claim − Allocation.
- Safe means no deadlock. Unsafe means deadlock is possible, not certain.
- The safety algorithm takes $O(m \times n^2)$ operations.

## Commonly confused

- **Unsafe state and deadlock:** every deadlocked state is unsafe, but an unsafe state may not lead to deadlock.
- **Claim and request:** a claim is the maximum a process may ever need. A request is what it asks for now.
- **[Added] Number of safe sequences:** a safe state can have more than one safe sequence.

## Prerequisites

- [Deadlock Basics and Necessary Conditions](./deadlock-basics.md)
- [Resource Allocation Graph](./resource-allocation-graph.md)
