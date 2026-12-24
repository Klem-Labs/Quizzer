# CPU Scheduling Quiz: Medium

Interview preparation quiz based on the [CPU scheduling notes](../../../notes/os/cpu-scheduling/).

- **Part A:** 12 multiple-choice questions, one correct option each, 1 mark each.
- **Part B:** 3 interview questions to answer aloud, 4 marks each.
- **Suggested time:** 35 minutes. Keep paper ready for Gantt charts.

Unless a question says otherwise, assume one CPU, no I/O and no context switch time. All times are in milliseconds.

## Part A: Multiple choice

### Question 1

A server has admitted a reasonable number of processes, but their memory use has since grown and main memory is now overcommitted. The OS moves some blocked processes out to disk and will bring them back later. Which scheduler makes this decision?

- A. Long-term scheduler
- B. Medium-term scheduler
- C. Short-term scheduler
- D. Dispatcher

<details>
<summary>Answer</summary>

**B.** Swapping existing processes out of and into memory is medium-term scheduling.

The long-term scheduler also affects how many processes are in memory, but it does so by deciding which *new* processes to admit. The short-term scheduler picks among ready processes, and the dispatcher only hands over the CPU.

Notes: [Types of Processor Scheduling](../../../notes/os/cpu-scheduling/scheduler-types.md)

</details>

### Question 2

Under FCFS, process P1 is running and issues a disk read. The CPU is then given to P2. Which statement is correct?

- A. P1 was pre-empted, so this system is not using pure FCFS
- B. P1 was pre-empted, which FCFS allows only for I/O
- C. P1 gave up the CPU itself, which is consistent with non-pre-emptive scheduling
- D. P1 should keep the CPU until the read completes, because FCFS is non-pre-emptive

<details>
<summary>Answer</summary>

**C.** Under non-pre-emptive scheduling, a process keeps the CPU until it terminates or moves to the waiting state. Blocking for I/O is voluntary, so it is not pre-emption.

D is the common trap: non-pre-emptive does not mean the process holds the CPU while it waits for I/O.

Notes: [Pre-emptive and Non-pre-emptive Scheduling](../../../notes/os/cpu-scheduling/preemptive-and-non-preemptive-scheduling.md)

</details>

### Question 3

The long-term scheduler admits only I/O-bound processes. What is the most likely result?

- A. The ready queue is often empty and the CPU is underused
- B. The device queues are often empty and the I/O devices are underused
- C. The ready queue grows long because each process has long CPU bursts
- D. The convoy effect appears because short bursts wait behind long ones

<details>
<summary>Answer</summary>

**A.** I/O-bound processes have many short CPU bursts and spend most of their time in device queues, so the CPU often has nothing to run.

B and C describe a CPU-bound mix. D needs at least one process with long bursts. This is why a long-term scheduler should aim for a balanced mix.

Notes: [CPU Scheduling Basics](../../../notes/os/cpu-scheduling/scheduling-basics.md)

</details>

### Question 4

These processes are scheduled with FCFS:

| Process | Arrival time | Burst time |
| --- | --- | --- |
| P1 | 0 | 3 |
| P2 | 5 | 4 |
| P3 | 6 | 2 |

What are the average turnaround time and the CPU utilization from time 0 until the last process completes?

- A. 7.67 ms and 100%
- B. 7.67 ms and 81.8%
- C. 3.33 ms and 100%
- D. 4 ms and 81.8%

<details>
<summary>Answer</summary>

**D.** The CPU is idle from 3 to 5 because nothing has arrived.

| P1 | Idle | P2 | P3 |
| --- | --- | --- | --- |
| 0–3 | 3–5 | 5–9 | 9–11 |

- Turnaround times: 3 − 0 = 3, 9 − 5 = 4, 11 − 6 = 5. Average = 12/3 = 4 ms.
- Utilization: 9 busy ms out of 11 = 81.8%.

7.67 ms is the average *completion* time, which you get if you forget to subtract arrival times.

Notes: [FCFS](../../../notes/os/cpu-scheduling/first-come-first-served.md), [CPU Scheduling Criteria](../../../notes/os/cpu-scheduling/scheduling-criteria.md)

</details>

### Question 5

Consider these processes:

| Process | Arrival time | Burst time |
| --- | --- | --- |
| P1 | 0 | 7 |
| P2 | 2 | 4 |
| P3 | 4 | 1 |
| P4 | 5 | 4 |

What is the average waiting time under SRT and under SPN?

- A. SRT 4 ms, SPN 3 ms
- B. SRT 3 ms, SPN 4 ms
- C. SRT 3 ms, SPN 3 ms
- D. SRT 7 ms, SPN 8 ms

<details>
<summary>Answer</summary>

**B.**

SRT:

| P1 | P2 | P3 | P2 | P4 | P1 |
| --- | --- | --- | --- | --- | --- |
| 0–2 | 2–4 | 4–5 | 5–7 | 7–11 | 11–16 |

Waiting times (turnaround − burst): P1 = 16 − 7 = 9, P2 = 5 − 4 = 1, P3 = 1 − 1 = 0, P4 = 6 − 4 = 2. Average = 12/4 = 3 ms.

SPN:

| P1 | P3 | P2 | P4 |
| --- | --- | --- | --- |
| 0–7 | 7–8 | 8–12 | 12–16 |

Waiting times: P1 = 0, P2 = 6, P3 = 3, P4 = 7. Average = 16/4 = 4 ms.

D gives the average *turnaround* times. Under SPN, P1 runs to completion even though shorter processes arrive.

Notes: [SRT](../../../notes/os/cpu-scheduling/shortest-remaining-time.md), [SPN](../../../notes/os/cpu-scheduling/shortest-process-next.md)

</details>

### Question 6

A candidate says: "SPN always gives the minimum average waiting time." What is the best correction?

- A. It is true only if burst times are equal
- B. It is true only if the time quantum is large
- C. It is false, because FCFS always gives a lower average
- D. It is guaranteed if all processes are available at the same time, but with staggered arrivals SRT can do better

<details>
<summary>Answer</summary>

**D.** If all processes are available together, running the shortest first minimizes average waiting time. With staggered arrivals, a long process may already be running when a short one arrives, and SPN cannot interrupt it. Question 5 is an example: SRT gives 3 ms and SPN gives 4 ms.

Notes: [SPN](../../../notes/os/cpu-scheduling/shortest-process-next.md)

</details>

### Question 7

These processes are scheduled with Round Robin and a time quantum of 3 ms:

| Process | Arrival time | Burst time |
| --- | --- | --- |
| P1 | 0 | 5 |
| P2 | 1 | 4 |
| P3 | 2 | 2 |

What are the average waiting time and the average response time?

- A. 5 ms and 2 ms
- B. 2 ms and 5 ms
- C. 5 ms and 5 ms
- D. 8.67 ms and 2 ms

<details>
<summary>Answer</summary>

**A.**

| P1 | P2 | P3 | P1 | P2 |
| --- | --- | --- | --- | --- |
| 0–3 | 3–6 | 6–8 | 8–10 | 10–11 |

| Process | Turnaround | Waiting | Response |
| --- | --- | --- | --- |
| P1 | 10 | 10 − 5 = 5 | 0 − 0 = 0 |
| P2 | 10 | 10 − 4 = 6 | 3 − 1 = 2 |
| P3 | 6 | 6 − 2 = 4 | 6 − 2 = 4 |
| Average | 8.67 | 5 | 2 |

At time 3, P2 and P3 are already in the ready queue, so P1 joins behind them.

Notes: [Round Robin](../../../notes/os/cpu-scheduling/round-robin.md)

</details>

### Question 8

Five CPU-bound processes share a CPU under Round Robin with a quantum of 20 ms. Every context switch takes 2 ms. After a process's slice ends, how long does it wait until its next slice begins?

- A. 80 ms
- B. 88 ms
- C. 90 ms
- D. 110 ms

<details>
<summary>Answer</summary>

**C.** Between the two slices there are 4 slices of other processes and 5 context switches: one before each of the other 4 slices, and one more to switch back.

4 × 20 + 5 × 2 = 90 ms

A is the formula (n − 1)q, which ignores context switch time. B misses the final switch. D is the full cycle including the process's own slice.

Notes: [Round Robin](../../../notes/os/cpu-scheduling/round-robin.md)

</details>

### Question 9

A scheduler uses HRRN. At time 10 the CPU becomes free and these processes are waiting:

| Process | Arrival time | Service time |
| --- | --- | --- |
| X | 0 | 6 |
| Y | 8 | 2 |
| Z | 5 | 4 |

No other processes arrive. In what order do they run?

- A. X, Y, Z
- B. X, Z, Y
- C. Y, Z, X
- D. Y, X, Z

<details>
<summary>Answer</summary>

**A.** Response ratio = (W + S)/S, recalculated at every decision.

| Time | X | Y | Z | Chosen |
| --- | --- | --- | --- | --- |
| 10 | (10 + 6)/6 = 2.67 | (2 + 2)/2 = 2 | (5 + 4)/4 = 2.25 | X |
| 16 | finished | (8 + 2)/2 = 5 | (11 + 4)/4 = 3.75 | Y |

Z runs last.

B is what you get if you do not recalculate at time 16. It is also the FCFS order. C is the SPN order. X, the longest process, goes first here because it has waited longest, which shows how HRRN avoids starvation.

Notes: [HRRN](../../../notes/os/cpu-scheduling/highest-response-ratio-next.md)

</details>

### Question 10

New processes keep arriving indefinitely, and no aging is used. Under which group of policies can a process starve?

- A. FCFS, Round Robin and HRRN
- B. SPN, SRT and fixed-priority scheduling
- C. SPN, HRRN and Round Robin
- D. FCFS, SRT and fixed-priority scheduling

<details>
<summary>Answer</summary>

**B.** In each of these, a stream of favoured processes (shorter or higher priority) can keep a process waiting forever.

FCFS and Round Robin serve processes in queue order, so each one gets its turn. HRRN raises a process's ratio as it waits, so it is eventually chosen. FCFS can cause very long waits through the convoy effect, but that is not starvation.

Notes: [Priority Scheduling](../../../notes/os/cpu-scheduling/priority-scheduling.md), [FCFS](../../../notes/os/cpu-scheduling/first-come-first-served.md)

</details>

### Question 11

A multilevel feedback queue has three queues:

- Q0: Round Robin, quantum 4 ms (highest priority)
- Q1: Round Robin, quantum 8 ms
- Q2: FCFS (lowest priority)

A process that uses its full quantum without finishing moves down one queue. A single process with a 20 ms CPU burst enters Q0, and no other process is in the system. In which queue does it finish, and how much CPU time does it get in that queue?

- A. Q1, 16 ms
- B. Q1, 8 ms
- C. Q2, 12 ms
- D. Q2, 8 ms

<details>
<summary>Answer</summary>

**D.** It uses 4 ms in Q0, is demoted, uses 8 ms in Q1, is demoted again, and runs its last 20 − 4 − 8 = 8 ms in Q2.

This is how a feedback queue favours short bursts without knowing burst times in advance: a burst of 4 ms or less would finish in Q0.

Notes: [Multilevel Queue and Multilevel Feedback Queue](../../../notes/os/cpu-scheduling/multilevel-feedback-queue.md)

</details>

### Question 12

Each process has a single CPU burst. In which case is every process's waiting time guaranteed to equal its response time?

- A. Round Robin with a quantum of 1 ms
- B. SRT with staggered arrivals
- C. Any non-pre-emptive policy
- D. Any policy that prevents starvation

<details>
<summary>Answer</summary>

**C.** Without pre-emption, a process waits only once, before it first gets the CPU. That wait is both its waiting time and its response time.

Under Round Robin and SRT, a pre-empted process returns to the ready queue, so its waiting time grows after the first response. Question 7 shows this: P1 has a response time of 0 but a waiting time of 5.

Notes: [CPU Scheduling Criteria](../../../notes/os/cpu-scheduling/scheduling-criteria.md)

</details>

## Part B: Interview questions

Answer each one aloud in about two minutes before you open the answer. Give yourself one mark per point covered.

### Question 13

How would you choose the time quantum for Round Robin? What goes wrong at each extreme?

<details>
<summary>Marking points</summary>

1. **Too large:** if the quantum exceeds the longest CPU burst, no process is pre-empted and Round Robin behaves like FCFS. Short processes wait behind long ones.
2. **Too small:** context switches take up a large share of CPU time and throughput falls.
3. **How to choose:** make it large compared with the context switch time but small enough for good response time. The usual range is 10–100 ms.
4. **Supporting numbers:** with n ready processes, the wait for the next slice is at most (n − 1)q, ignoring switches. For example, with a 2 ms switch, a 20 ms quantum spends 2/22 ≈ 9% of the time on switching, while a 2 ms quantum spends 50%.

**Likely follow-up:** "Does Round Robin improve turnaround time?" It mainly improves response time. Its average turnaround time is often worse than that of SPN.

</details>

### Question 14

Users report that a low-priority batch job submitted yesterday has still not run, although the CPU is always busy. The system uses fixed-priority scheduling. What is happening, and how would you fix it?

<details>
<summary>Marking points</summary>

1. **Diagnosis:** this is starvation. Higher priority processes keep arriving, and a lower priority queue is served only when all higher ones are empty.
2. **Why the metric misleads:** high CPU utilization says nothing about fairness. The two are separate scheduling criteria.
3. **Fix:** use aging, which raises a process's priority the longer it waits, so it eventually runs.
4. **Where it fits:** a multilevel feedback queue can do this by moving long-waiting processes to a higher queue. A plain multilevel queue cannot, because queue assignment is permanent.

**Likely follow-up:** "How is this different from the convoy effect?" In the convoy effect, short processes wait a long time behind a long one but do run eventually. A starving process may never run.

</details>

### Question 15

You are designing a scheduler for a machine that runs both interactive applications and long background computations. Burst times are not known in advance. Which policy would you pick, and why not the others?

<details>
<summary>Marking points</summary>

1. **Choice:** a multilevel feedback queue. It adapts to what a process does, so it does not need burst times in advance.
2. **How it serves both groups:** interactive and I/O-bound processes use short bursts and stay in high-priority queues. CPU-bound work uses its full quantum and moves down.
3. **Why not the others:** SPN and SRT need burst estimates and can starve long processes. FCFS is unsuitable for interactive use. Round Robin is a reasonable simple option, but it does not favour interactive processes.
4. **Costs:** it has high overhead and several parameters to set (number of queues, algorithm per queue, and the promotion, demotion and entry rules). It needs aging to prevent starvation.

**Likely follow-up:** "Could a process cheat this scheduler?" Yes. If demotion happens only when a full quantum is used, a process can give up the CPU just before its quantum ends and stay in a high-priority queue. Counting total CPU time used at each level prevents this. This follow-up goes beyond the notes.

</details>

## Scoring

Part A is worth 12 marks and Part B is worth 12 marks.

| Score | Suggested next step |
| --- | --- |
| 20–24 | Move on to harder problems |
| 14–19 | Reread the notes linked from the questions you missed |
| Below 14 | Reread the topic, then redo the worked examples by hand |
