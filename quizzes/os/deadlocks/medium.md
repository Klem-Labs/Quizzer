# Deadlocks Quiz: Medium

Interview preparation quiz based on the [deadlocks notes](../../../notes/os/deadlocks/).

- **Part A:** 12 multiple-choice questions, one correct option each, 1 mark each.
- **Part B:** 3 interview questions to answer aloud, 4 marks each.
- **Suggested time:** 35 minutes. Keep paper ready for matrices and resource graphs.

## Part A: Multiple choice

### Question 1

Two processes P1 and P2 communicate with messages. Both execute a blocking `receive()` from the other before executing `send()` to the other. Which statement is correct?

- A. These are reusable resources, and deadlock occurs
- B. These are consumable resources, and deadlock occurs
- C. These are consumable resources, and deadlock cannot occur because there is no limit on their count
- D. These are reusable resources, and starvation occurs but not deadlock

<details>
<summary>Answer</summary>

**B.** Messages are **consumable** resources: they are created and destroyed, unlike reusable resources (such as files or devices) that are not depleted by use. Because both `receive()` calls are blocking, P1 waits for a message from P2 while P2 waits for a message from P1, so neither can ever reach `send()`.

C is a common trap: having no fixed limit on consumable resources does not prevent deadlock when each process waits for a resource the other has not yet created.

Notes: [Deadlock Basics and Necessary Conditions](../../../notes/os/deadlocks/deadlock-basics.md)

</details>

### Question 2

Which statement accurately describes the relationship between **hold and wait** and **circular wait**?

- A. Hold and wait implies circular wait
- B. Circular wait implies hold and wait, but hold and wait can exist without a cycle
- C. Hold and wait and circular wait are equivalent conditions
- D. Circular wait can occur without hold and wait as long as mutual exclusion holds

<details>
<summary>Answer</summary>

**B.** In a circular wait, each process in the chain holds at least one resource while waiting for the next process's resource, so hold and wait necessarily holds. However, a process can hold one resource and wait for another held by a process that is *not* waiting on anything—that is hold and wait without a cycle.

A and C confuse the direction of implication. D is false because every process in a cycle must be both holding and waiting.

Notes: [Deadlock Basics and Necessary Conditions](../../../notes/os/deadlocks/deadlock-basics.md)

</details>

### Question 3

A resource allocation graph (RAG) has four processes (P1–P4) and two resource types, R1 and R2, each with **two instances**. The edges are:

- Request edges: P1 → R1, P3 → R2
- Assignment edges: R1 → P2, R1 → P3, R2 → P1, R2 → P4

Which statement is true?

- A. Deadlock exists because the graph contains a cycle
- B. No deadlock exists, because a cycle never causes deadlock when there are multiple instances
- C. No deadlock exists, because P2 and P4 are not waiting and can release instances needed by P1 and P3
- D. The graph is acyclic because P2 and P4 have no outgoing edges

<details>
<summary>Answer</summary>

**C.** There is a cycle: P1 → R1 → P3 → R2 → P1. However, R1 and R2 each have two instances, and P2 and P4 are not waiting on any resource. When P2 releases its instance of R1, P1 can proceed; when P4 releases its instance of R2, P3 can proceed. The cycle is broken, so there is no deadlock.

A assumes a cycle is always sufficient for deadlock, which holds only for single-instance resources. B goes too far in the opposite direction: with multiple instances, a cycle *may* cause deadlock. D is false because P2 and P4 simply lie outside the cycle.

Notes: [Resource Allocation Graph](../../../notes/os/deadlocks/resource-allocation-graph.md)

</details>

### Question 4

A system has three single-instance resource types (R1, R2, R3) and four processes (P1–P4):

- R1 is assigned to P2 and requested by P1 and P3
- R2 is assigned to P3 and requested by P2
- R3 is assigned to P1 and requested by P4

When you collapse this RAG into a wait-for graph, which statement is correct?

- A. No deadlock exists, because P1 and P4 are not part of any cycle
- B. Deadlock exists, and the cycle is P2 → P3 → P2
- C. Deadlock exists, and the cycle is P1 → P2 → P3 → P1
- D. No deadlock exists, because R1 is requested by more than one process

<details>
<summary>Answer</summary>

**B.** Replacing each resource node with direct process-to-process edges gives:

- From R1 (held by P2, requested by P1 and P3): P1 → P2, P3 → P2
- From R2 (held by P3, requested by P2): P2 → P3
- From R3 (held by P1, requested by P4): P4 → P1

This graph contains the cycle P2 → P3 → P2. Because every resource has a single instance, a cycle guarantees deadlock.

A is false because a cycle anywhere in a single-instance wait-for graph means deadlock (and P1 and P4 are blocked behind the deadlocked processes anyway). C is wrong because there is no edge from P3 to P1. D is irrelevant: multiple processes may request the same single-instance resource.

Notes: [Resource Allocation Graph](../../../notes/os/deadlocks/resource-allocation-graph.md), [Deadlock Detection and Recovery](../../../notes/os/deadlocks/deadlock-detection-and-recovery.md)

</details>

### Question 5

To prevent deadlock, an OS enforces a total ordering on resource types: R1 < R2 < R3 < R4. Process P currently holds R1 and R3, and now tries to acquire R2. Which statement is correct?

- A. Allowed, because R2 > R1
- B. Allowed, because P does not already hold R2
- C. Disallowed, because P already holds R3, which follows R2 in the ordering
- D. Disallowed, because circular-wait prevention requires all resources to be requested at once

<details>
<summary>Answer</summary>

**C.** Under total ordering, once a process holds a resource of type R, it may subsequently request only resource types that *follow* R in the ordering. Because P already holds R3, requesting R2 violates the increasing order rule.

A ignores R3. B ignores the ordering constraint altogether. D confuses circular-wait prevention with hold-and-wait prevention.

Notes: [Deadlock Prevention](../../../notes/os/deadlocks/deadlock-prevention.md)

</details>

### Question 6

An OS uses the following rule: if a process holding some resources requests another resource that cannot be immediately allocated, all resources it currently holds are released and must be requested again together with the new resource. Which necessary condition does this prevent, and what is its main drawback?

- A. Hold and wait; poor resource utilization
- B. No pre-emption; pre-empts more often than necessary
- C. Circular wait; disallows incremental resource requests
- D. Mutual exclusion; cannot be used for non-sharable devices

<details>
<summary>Answer</summary>

**B.** Forcing a process to give up held resources when a new request blocks directly breaks the **no pre-emption** condition. Its main drawback is that it pre-empts more often than necessary, and it works best when resource state can be saved and restored easily.

A describes the all-at-once request strategy. C describes total resource ordering. D describes a condition that in general cannot be removed.

Notes: [Deadlock Prevention](../../../notes/os/deadlocks/deadlock-prevention.md)

</details>

### Question 7

A system has four processes and three resource types with total resources $R = (9, 6, 6)$ and the following state:

| Process | Claim (R1, R2, R3) | Allocation (R1, R2, R3) |
| --- | --- | --- |
| P1 | 4, 3, 2 | 2, 1, 1 |
| P2 | 5, 2, 3 | 3, 1, 2 |
| P3 | 3, 3, 2 | 1, 2, 0 |
| P4 | 4, 3, 3 | 1, 1, 1 |

Which of the following is a valid safe sequence under the banker's algorithm?

- A. ⟨P1, P2, P3, P4⟩
- B. ⟨P4, P2, P3, P1⟩
- C. ⟨P2, P1, P3, P4⟩
- D. No safe sequence exists; the state is unsafe

<details>
<summary>Answer</summary>

**C.** First compute Available ($V = R - \sum A$) and Need ($C - A$):

- $\sum A = (7, 5, 4)$, so $V = (9, 6, 6) - (7, 5, 4) = (2, 1, 2)$.
- Need: P1 = (2, 2, 1), P2 = (2, 1, 1), P3 = (2, 1, 2), P4 = (3, 2, 2).

Run the safety algorithm with Work = (2, 1, 2):

| Step | Check (Need ≤ Work) | Work after release |
| --- | --- | --- |
| P2 | (2, 1, 1) ≤ (2, 1, 2) | (2, 1, 2) + (3, 1, 2) = (5, 2, 4) |
| P1 | (2, 2, 1) ≤ (5, 2, 4) | (5, 2, 4) + (2, 1, 1) = (7, 3, 5) |
| P3 | (2, 1, 2) ≤ (7, 3, 5) | (7, 3, 5) + (1, 2, 0) = (8, 5, 5) |
| P4 | (3, 2, 2) ≤ (8, 5, 5) | (8, 5, 5) + (1, 1, 1) = (9, 6, 6) |

Every process finishes, so ⟨P2, P1, P3, P4⟩ is a safe sequence (note that other safe sequences starting with P2 or P3 also exist).

A fails at step 1 because P1 needs 2 units of R2 while only 1 is available. B fails at step 1 because P4 needs 3 units of R1 while only 2 are available.

Notes: [Deadlock Avoidance and the Banker's Algorithm](../../../notes/os/deadlocks/bankers-algorithm.md)

</details>

### Question 8

Starting from the state in Question 7 ($V = (2, 1, 2)$), suppose P1 submits the request `(1, 0, 1)`. What does the banker's resource-request algorithm do?

- A. Grant it immediately, because `Request ≤ Need` and `Request ≤ Available`
- B. Raise an error, because `Request` exceeds P1's remaining need
- C. Make P1 wait and restore the old state, because granting it leaves the system unsafe
- D. Grant it immediately, because P1's new need `(1, 2, 0)` is less than $R$

<details>
<summary>Answer</summary>

**C.** Step through the resource-request algorithm:

1. `Request ≤ Need₁`: (1, 0, 1) ≤ (2, 2, 1) — passes.
2. `Request ≤ Available`: (1, 0, 1) ≤ (2, 1, 2) — passes.
3. Pretend to allocate:
   - Available′ = (2, 1, 2) − (1, 0, 1) = (1, 1, 1)
   - Allocation′₁ = (2, 1, 1) + (1, 0, 1) = (3, 1, 2)
   - Need′₁ = (2, 2, 1) − (1, 0, 1) = (1, 2, 0)
4. Run the safety check with Work = (1, 1, 1):
   - P1 needs (1, 2, 0) — blocked on R2 (2 > 1).
   - P2 needs (2, 1, 1) — blocked on R1 (2 > 1).
   - P3 needs (2, 1, 2) — blocked on R1 and R3.
   - P4 needs (3, 2, 2) — blocked on all three.

No process can finish, so the resulting state is **unsafe**. The allocation is rolled back and P1 must wait.

A skips step 4 (the safety check), which is the whole point of the banker's algorithm. B fails to compare against P1's actual Need of (2, 2, 1). D checks the wrong condition entirely.

Notes: [Deadlock Avoidance and the Banker's Algorithm](../../../notes/os/deadlocks/bankers-algorithm.md)

</details>

### Question 9

A system uses **process initiation denial** and has total resources $R = (10, 8)$. Two processes are already running with maximum claims P1 = (4, 3) and P2 = (3, 4). A new process P3 tries to start. Which maximum claim for P3 can be admitted?

- A. (4, 1)
- B. (3, 2)
- C. (3, 1)
- D. (4, 2)

<details>
<summary>Answer</summary>

**C.** Process initiation denial starts $P_{n+1}$ only if:

$$R_j \ge C_{(n+1)j} + \sum_{i=1}^{n} C_{ij}, \quad \forall j$$

Current claims sum to (4, 3) + (3, 4) = (7, 7), leaving headroom of (10, 8) − (7, 7) = (3, 1).

Only (3, 1) fits: (7, 7) + (3, 1) = (10, 8) ≤ (10, 8). A pushes R1 to 11, B pushes R2 to 9, and D exceeds both.

Notes: [Deadlock Avoidance and the Banker's Algorithm](../../../notes/os/deadlocks/bankers-algorithm.md)

</details>

### Question 10

In a system using deadlock avoidance with **claim edges**, single-instance resources R1 and R2 are shared by P1 and P2. Currently R1 is assigned to P1 and requested by P2, and both P1 and P2 have dotted claim edges to R2. Now P2 requests R2. What should the OS do?

- A. Grant R2 to P2, because R2 is currently free
- B. Deny the request, because assigning R2 to P2 creates a cycle (an unsafe state)
- C. Pre-empt R1 from P1 so P2 can finish
- D. Abort P2, because the claim edge indicates a deadlock already exists

<details>
<summary>Answer</summary>

**B.** If R2 is assigned to P2, the graph contains the edges P2 → R1 (wait), R1 → P1 (assigned), P1 → R2 (claim), and R2 → P2 (assigned)—a cycle. Under claim-edge avoidance, a request is granted only if it does not form a cycle, because a cycle indicates an unsafe state.

A ignores future requests represented by claim edges. C and D describe recovery actions, which avoidance does not need because it refuses the unsafe allocation beforehand.

Notes: [Deadlock Avoidance and the Banker's Algorithm](../../../notes/os/deadlocks/bankers-algorithm.md)

</details>

### Question 11

A system has total resources $R = (3, 2, 3)$, available vector $V = (1, 0, 1)$, and the following current state:

| Process | Request Q (R1, R2, R3) | Allocation A (R1, R2, R3) |
| --- | --- | --- |
| P1 | 1, 1, 1 | 1, 1, 0 |
| P2 | 1, 0, 0 | 1, 0, 1 |
| P3 | 2, 1, 1 | 0, 1, 1 |
| P4 | 0, 0, 1 | 0, 0, 0 |

Using the multi-instance deadlock detection algorithm, which processes are deadlocked?

- A. None, because P2 and P4 can finish
- B. P1 and P3
- C. P1, P3 and P4
- D. All four processes

<details>
<summary>Answer</summary>

**B.** Trace the detection algorithm:

1. Mark any process whose Allocation row is all zeros: **P4** is marked.
2. Initialize $W = V = (1, 0, 1)$.
3. Check unmarked processes for $Q_i \le W$:
   - P2 has $Q_2 = (1, 0, 0) \le (1, 0, 1)$. Mark **P2** and set $W = (1, 0, 1) + (1, 0, 1) = (2, 0, 2)$.
4. Check remaining unmarked processes (P1 and P3):
   - P1 needs (1, 1, 1) — blocked on R2 (1 > 0).
   - P3 needs (2, 1, 1) — blocked on R2 (1 > 0).
5. No more processes can be marked. Terminate.

The unmarked processes—**P1 and P3**—are deadlocked.

C forgets that P4 is marked (in fact, P4 has both an all-zero Allocation row and $Q_4 = (0, 0, 1) \le (1, 0, 1)$). A assumes that any process finishing means no deadlock, which is false.

Notes: [Deadlock Detection and Recovery](../../../notes/os/deadlocks/deadlock-detection-and-recovery.md)

</details>

### Question 12

What is the key difference between the multi-instance deadlock detection algorithm and the banker's safety algorithm?

- A. Detection compares current requests ($Q$) with available resources, whereas the safety algorithm compares maximum remaining needs (Claim − Allocation) with available resources
- B. Detection works only for single-instance resources, whereas the safety algorithm works for multiple instances
- C. Detection aborts processes during the check itself, whereas the safety algorithm only marks them
- D. The safety algorithm ignores the Allocation matrix, whereas detection adds Allocation to Work

<details>
<summary>Answer</summary>

**A.** Both algorithms maintain a work vector and repeatedly find a process whose vector is ≤ Work, then add that process's Allocation back to Work. The difference is what they compare against Work: detection checks actual **current requests** ($Q$), while the safety algorithm checks **maximum remaining needs** (Claim − Allocation).

B is false because the wait-for graph is for single-instance resources, while the matrix algorithm handles multiple instances. C and D are both false: neither algorithm aborts processes during the check, and both add Allocation to Work when a process can finish.

Notes: [Deadlock Detection and Recovery](../../../notes/os/deadlocks/deadlock-detection-and-recovery.md), [Deadlock Avoidance and the Banker's Algorithm](../../../notes/os/deadlocks/bankers-algorithm.md)

</details>

## Part B: Interview questions

Answer each one aloud in about two minutes before you open the answer. Give yourself one mark per point covered.

### Question 13

A candidate says: "In the banker's algorithm, refusing to enter an unsafe state means deadlock avoidance guarantees every unsafe state would have led to deadlock." Is this right? Explain how safe, unsafe, and deadlocked states relate, and how avoidance works.

<details>
<summary>Marking points</summary>

1. **Correct the claim:** it is false. Every deadlocked state is unsafe, but an unsafe state does *not* necessarily lead to deadlock—deadlock is possible, not certain.
2. **Define safe vs unsafe:** a state is safe if there exists a safe sequence in which each process can obtain its remaining need, finish, and release its resources. An unsafe state has no such sequence, so if processes actually request up to their maximum claims, deadlock may occur.
3. **How avoidance works:** avoidance allows mutual exclusion, hold and wait, and no pre-emption, but checks every request dynamically via the resource-request algorithm and refuses (rolls back) any allocation that would leave the system unsafe.
4. **Main trade-offs:** it is less restrictive than prevention and needs no pre-emption or rollback of running processes, but it requires knowing future maximum claims in advance, assumes a fixed number of resources, and can block processes for long periods.

**Likely follow-up:** "What happens if a process asks for more than its declared Claim?" The resource-request algorithm raises an exception (error), because the process has exceeded its maximum claim.

</details>

### Question 14

You are designing a system where resource requests are unpredictable and processes do not know their maximum needs in advance. Which of prevention, avoidance, or detection would you choose, and how do the three compare?

<details>
<summary>Marking points</summary>

1. **Choice:** deadlock detection and recovery. It grants resources whenever possible and requires no advance knowledge of future requests.
2. **Why not avoidance:** the banker's algorithm requires processes to declare future maximum claims in advance and assumes a fixed number of resources.
3. **Why not prevention:** prevention is conservative and undercommits resources. Hold-and-wait prevention requires knowing all resources in advance, and resource ordering disallows incremental requests.
4. **Trade-off and recovery:** detection allows deadlocks to occur and suffers pre-emption/rollback losses during recovery. Recovery options are aborting all deadlocked processes, rolling them back to checkpoints, successively aborting processes until deadlock clears, or successively pre-empting resources until deadlock clears.

**Likely follow-up:** "How do you decide whether to run the detection algorithm on every request or periodically?" Running it on every request catches deadlock immediately but adds overhead; running it periodically reduces overhead but lets deadlocked processes sit longer before recovery. This follow-up goes beyond the notes.

</details>

### Question 15

Deadlock requires four necessary conditions to hold simultaneously. Walk through each condition, explain how prevention tries to break it, and note why one of them is usually treated as the most practical direct method.

<details>
<summary>Marking points</summary>

1. **Mutual exclusion:** generally cannot be broken because many resources (such as printers) are non-sharable by nature.
2. **Hold and wait:** require a process to request all required resources at once and block until all are available. Drawbacks are long waiting times, poor resource utilization, and needing to know all resources in advance.
3. **No pre-emption:** if a request blocks, release all currently held resources and request them again later, or pre-empt another process (only when priorities differ). Drawback is pre-empting more often than necessary.
4. **Circular wait (the direct method):** impose a total ordering on resource types and require processes to request resources in increasing order. It can be enforced via compile-time checks with no run-time computation, though it disallows incremental requests.

**Likely follow-up:** "Can one prevention strategy handle both reusable and consumable resources?" No—there is no single effective strategy that handles all types of deadlocks, especially with consumable resources such as blocking message receives.

</details>

## Scoring

Part A is worth 12 marks and Part B is worth 12 marks.

| Score | Suggested next step |
| --- | --- |
| 20–24 | Move on to harder problems |
| 14–19 | Reread the notes linked from the questions you missed |
| Below 14 | Reread the topic, then redo the worked examples by hand |
