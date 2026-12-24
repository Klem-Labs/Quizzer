# Processes Quiz: Medium

Interview preparation quiz based on the [Processes notes](../../../notes/os/processes/).

- **Part A:** 12 multiple-choice questions, one correct option each, 1 mark each.
- **Part B:** 3 interview questions to answer aloud, 4 marks each.
- **Suggested time:** 30 minutes. Keep paper ready to sketch state transitions.

## Part A: Multiple choice

### Question 1

Two users run the same text editor binary at the same time. Which statement best describes what the OS manages?

- A. One program and one process, because both users share the same code on disk
- B. One program and two processes, each with its own PCB and data
- C. Two programs and one process image stored as a single contiguous block
- D. Two processes that share a single program counter inside the primary process table

<details>
<summary>Answer</summary>

**B.** A program is a passive file on disk, while a process is an instance of a program in execution. One program can have several processes, and each process has its own PCB containing its own identifier, program counter, registers and data.

A confuses program with process. C gets both the relationship and memory layout wrong: with paging or segmentation, a process image does not even have to be contiguous. D is wrong because each process executes independently and needs its own program counter in its PCB.

Notes: [Processes and the Process Control Block](../../../notes/os/processes/process-and-pcb.md)

</details>

### Question 2

In a PCB, the three groups of process attributes are identification, state information and control information. Which entry belongs to **process state information**?

- A. Whether the process is currently Ready, Running or Blocked
- B. The identifier of the parent process that created it
- C. Contents of user-visible registers, control and status registers, and stack pointers
- D. Scheduling priority, interprocess communication data and memory management pointers

<details>
<summary>Answer</summary>

**C.** Despite its name, *process state information* means the contents of the processor registers: user-visible registers, control and status registers, and stack pointers.

A is a classic trap: the scheduling state (Ready, Running, Blocked) is part of *process control information*, not process state information. B belongs to *process identification*. D also belongs to *process control information*.

Notes: [Processes and the Process Control Block](../../../notes/os/processes/process-and-pcb.md)

</details>

### Question 3

When the OS decides to create a new process, which step must happen **first**?

- A. Allocate space for the process image
- B. Initialize the PCB
- C. Assign a unique process identifier
- D. Set the appropriate linkages into scheduling queues

<details>
<summary>Answer</summary>

**C.** The OS assigns a unique process identifier first, before allocating space, initializing the PCB, setting linkages, and creating or expanding other data structures.

Because the identifier may simply be an index into the primary process table, assigning it first lets the OS reserve the entry before populating the rest of the process's structures.

Notes: [Process Creation and Termination](../../../notes/os/processes/process-creation-and-termination.md)

</details>

### Question 4

A database worker process is terminated by the OS because it waited longer than the configured maximum for a lock release event. A separate batch job is terminated because it used more total CPU time than allowed. What are the two termination reasons, in order?

- A. Time limit exceeded, then time overrun
- B. Time overrun, then time limit exceeded
- C. Operator or OS intervention, then time limit exceeded
- D. Time overrun, then I/O failure

<details>
<summary>Answer</summary>

**B.** Waiting too long for a specific event is **time overrun**. Running longer than the specified total time limit is **time limit exceeded**.

A swaps the two definitions. C and D do not match the stated causes.

Notes: [Process Creation and Termination](../../../notes/os/processes/process-creation-and-termination.md)

</details>

### Question 5

A user process attempts to open a system file it has no permission to access, and then another user process attempts to execute a CPU instruction reserved for the kernel. Which pair of termination reasons applies?

- A. Bounds violation and invalid instruction
- B. Protection error and invalid instruction
- C. Bounds violation and privileged instruction
- D. Protection error and privileged instruction

<details>
<summary>Answer</summary>

**D.** Accessing a resource (such as a file) without permission is a **protection error**. Executing an instruction that exists on the CPU but is reserved for the OS is a **privileged instruction** error.

A **bounds violation** concerns accessing a disallowed memory location, not a resource like a file. An **invalid instruction** is a non-existent instruction, whereas a privileged instruction is valid hardware functionality restricted to kernel mode.

Notes: [Process Creation and Termination](../../../notes/os/processes/process-creation-and-termination.md)

</details>

### Question 6

A process in the five-state model is currently in the **Blocked** state waiting for a disk read. Which transitions are legal from **Blocked**?

- A. Blocked → Ready and Blocked → Exit
- B. Blocked → Ready and Blocked → Running
- C. Blocked → Running and Blocked → Exit
- D. Blocked → Ready only

<details>
<summary>Answer</summary>

**A.** When the event occurs, the process moves **Blocked → Ready**. A parent may also terminate a blocked process, giving **Blocked → Exit**.

B and C are wrong because there is **no Blocked → Running transition** in the five-state model; only a Ready process can be dispatched. D misses the termination transition by a parent.

Notes: [Process States](../../../notes/os/processes/process-states.md)

</details>

### Question 7

A running process hits the end of its allowable uninterrupted execution time on the CPU. Another running process issues a blocking disk read. Where does each process move in the five-state model?

- A. Both move to Blocked
- B. Both move to Ready
- C. The first moves to Ready; the second moves to Blocked
- D. The first moves to Exit; the second moves to Ready

<details>
<summary>Answer</summary>

**C.** On a timeout, the process still has CPU work it can do immediately, so it moves **Running → Ready**. When a process requests an event it must wait for (such as I/O), it moves **Running → Blocked**.

A confuses timeout with an event wait. B ignores that the second process cannot use the CPU until the disk read completes. D treats a normal time-slice expiry as termination.

Notes: [Process States](../../../notes/os/processes/process-states.md)

</details>

### Question 8

A running process divides by zero, causing the OS to take control. Meanwhile, a second process is interrupted by a hardware clock tick. How are these two events classified?

- A. Both are interrupts, because both transfer control to the OS
- B. The divide-by-zero is a trap; the clock tick is an interrupt
- C. The divide-by-zero is a supervisor call; the clock tick is a trap
- D. The divide-by-zero is an interrupt; the clock tick is a supervisor call

<details>
<summary>Answer</summary>

**B.** A **trap** is generated by an error or exception condition within the currently running process (such as divide-by-zero). An **interrupt** comes from outside the running process, such as a clock or I/O device.

A **supervisor call** is an explicit request from the running program to invoke an OS service (system call), not an accidental arithmetic error or an external timer event.

Notes: [Process Switching and Mode Switching](../../../notes/os/processes/process-switching.md)

</details>

### Question 9

A clock interrupt occurs while process P1 is running in user mode. The OS runs the interrupt handler in kernel mode, updates its accounting, and decides to let P1 keep running. Which statement is correct?

- A. A process switch occurred, but not a mode switch
- B. Neither a mode switch nor a process switch occurred
- C. Both a mode switch and a process switch occurred
- D. A mode switch occurred, but not a process switch

<details>
<summary>Answer</summary>

**D.** Handling the interrupt required switching the processor from user mode to kernel mode (and back), so a **mode switch** occurred. Because P1 remained in the Running state, no **process switch** occurred.

This is why mode switching and process switching are distinct concepts: an interrupt always triggers a mode switch from user mode, but it does not necessarily lead to a process switch.

Notes: [Process Switching and Mode Switching](../../../notes/os/processes/process-switching.md)

</details>

### Question 10

Why does a process switch carry higher overhead than a mode switch alone?

- A. A mode switch does not need to change the program counter or switch to kernel mode
- B. A process switch changes the state of the running process, so the OS must make substantial changes to its environment instead of only lightweight context save and restore
- C. A process switch requires moving the running process image out to disk every time
- D. A mode switch happens only during supervisor calls, which bypass the PCB completely

<details>
<summary>Answer</summary>

**B.** If the running process stays in the Running state during a mode switch, saving and restoring context involves little overhead. When the running process is moved to another state and replaced by a different process, the OS must update its state and environment substantially, making a process switch more expensive.

A is false because a mode switch sets the PC to the interrupt handler and changes mode to kernel mode. C confuses process switching with swapping. D is false because interrupts and traps also cause mode switches and save context into the PCB.

Notes: [Process Switching and Mode Switching](../../../notes/os/processes/process-switching.md)

</details>

### Question 11

In the seven-state process model (with two suspend states), process P is in **Blocked/suspend** waiting for a network packet. The packet arrives while main memory is still full. What happens to P's state?

- A. Blocked/suspend → Ready
- B. Blocked/suspend → Ready/suspend
- C. Blocked/suspend → Blocked
- D. It stays in Blocked/suspend until memory frees up

<details>
<summary>Answer</summary>

**B.** When the event occurs, P is no longer waiting for the packet, so it moves from **Blocked/suspend** to **Ready/suspend**. It remains in secondary memory until the OS chooses to activate (load) it into main memory.

A is the common trap: **Ready** means the process is in main memory, which P is not. C ignores that the event actually occurred and would keep P marked as waiting. D also fails to record that P is now ready to run once loaded.

Notes: [Suspended Processes and Swapping](../../../notes/os/processes/suspended-processes.md)

</details>

### Question 12

A system has all processes in main memory currently waiting for I/O. The OS moves process P1 from **Blocked** to disk and brings in process P2 from disk. Which statement accurately describes P1 and the difference between **blocked** and **suspended**?

- A. P1 is blocked/suspend; blocked means waiting for an event, while suspended means not in main memory
- B. P1 is ready/suspend; blocked means not in main memory, while suspended means waiting for an event
- C. P1 is blocked/suspend; suspended means the process cannot also be waiting for an event
- D. P1 is ready/suspend; any process swapped out automatically becomes runnable

<details>
<summary>Answer</summary>

**A.** Moving a **Blocked** process to disk puts it in **Blocked/suspend**. **Blocked** means waiting for an event, whereas **suspended** means not in main memory. The two concepts are independent, so a process can be either, both or neither.

B swaps the two definitions. C is false because a suspended process *may or may not* be waiting on an event. D ignores that swapping out a blocked process does not satisfy the event it is waiting for.

Notes: [Suspended Processes and Swapping](../../../notes/os/processes/suspended-processes.md)

</details>

## Part B: Interview questions

Answer each one aloud in about two minutes before you open the answer. Give yourself one mark per point covered.

### Question 13

What is the difference between a **mode switch** and a **process switch**? Walk through an example where one happens without the other.

<details>
<summary>Marking points</summary>

1. **Definitions:** a mode switch changes the processor mode (user to kernel or back), whereas a process switch interrupts the running process and assigns the CPU to a different process.
2. **Process state:** during a mode switch alone, the currently running process may stay in the Running state. A process switch changes the state of the running process (e.g., Running → Ready or Blocked) and dispatches another.
3. **Overhead:** a mode switch requires only lightweight context saving and restoration (PC, registers, stack information in the PCB). A process switch requires more effort because the OS must make substantial changes to the process's environment.
4. **Concrete example:** a clock interrupt or non-blocking system call triggers a mode switch into kernel mode; after handling it, the OS can return directly to the same process without switching to another.

**Likely follow-up:** "What are the three mechanisms that give the OS control from a running process?" Interrupts (external, such as clock or I/O), traps (errors or exceptions within the process) and supervisor calls (explicit system calls).

</details>

### Question 14

Even with multiprogramming in the five-state model, the CPU can still sit idle most of the time. Why does this happen, and how do swapping and the two-suspend-state model solve it?

<details>
<summary>Marking points</summary>

1. **Why the CPU idles:** the processor is much faster than I/O, so all processes held in main memory can easily end up in the Blocked state waiting for I/O at the same time.
2. **Swapping:** instead of simply expanding main memory (which is inefficient), the OS moves part or all of a blocked process out to disk (suspend queue) and activates a ready process from disk or admits a new one.
3. **Why two suspend states:** with a single suspend state, the OS cannot tell whether a swapped-out process is still waiting on an event or ready to run. Splitting it into **Ready/suspend** and **Blocked/suspend** tracks both independently.
4. **Key transitions:** when a **Blocked/suspend** process's event occurs, it moves to **Ready/suspend** (not Ready, since it is still on disk). Only activation moves **Ready/suspend → Ready** (or **Blocked/suspend → Blocked**).

**Likely follow-up:** "Besides swapping to free memory, why else might a process be suspended?" Interactive user request, parent process request, timing (periodic execution suspended between runs), or another OS reason such as suspending a background process.

</details>

### Question 15

How does the OS create a new process, and what must it store in the PCB so that the process can be interrupted and resumed later?

<details>
<summary>Marking points</summary>

1. **Creation triggers:** new batch job, interactive logon, created by the OS to provide a service, or spawned by an existing process (parent creating a child).
2. **Creation steps (in order):** assign a unique PID, allocate space for the process, initialize the PCB, set appropriate linkages, and create or expand other data structures.
3. **Three PCB attribute groups:** process identification (PID, parent PID, user ID), process state information (user-visible registers, control and status registers, stack pointers), and process control information (scheduling/state info, data structuring, IPC, privileges, memory management, resource ownership/utilization).
4. **Why it enables resume:** saving the register contents, program counter and stack details lets the OS interrupt the process at any point and later restore its execution as if no interruption had occurred.

**Likely follow-up:** "Does a process image always occupy a contiguous block of memory?" Only in the simplest case. With paging or segmentation, the process image can be spread over several blocks, and the OS tracks its location using process tables.

</details>

## Scoring

Part A is worth 12 marks and Part B is worth 12 marks.

| Score | Suggested next step |
| --- | --- |
| 20–24 | Move on to harder problems |
| 14–19 | Reread the notes linked from the questions you missed |
| Below 14 | Reread the topic, then redraw the state diagrams and review the transition tables |
