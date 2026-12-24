# OS Fundamentals Quiz: Medium

Interview preparation quiz based on the [OS fundamentals notes](../../../notes/os/os-fundamentals/).

- **Part A:** 12 multiple-choice questions, one correct option each, 1 mark each.
- **Part B:** 3 interview questions to answer aloud, 4 marks each.
- **Suggested time:** 30 minutes.

## Part A: Multiple choice

### Question 1

A machine powers on and must initialize its CPU registers, device controllers and memory contents before loading the OS kernel into main memory. Which component runs first, and where is it stored?

- A. The kernel, loaded from secondary storage
- B. The bootstrap program, stored in firmware (EEPROM)
- C. The utilities layer, stored in main memory
- D. The scheduler, stored in the primary process table

<details>
<summary>Answer</summary>

**B.** The bootstrap program runs at power-up or restart, initializes system components, and then loads the OS kernel into main memory and starts it. It is stored in firmware (EEPROM) so it is available before the OS is loaded.

A is backwards: the kernel is loaded *by* the bootstrap program. C and D describe software components that only run after the OS is initialized.

Notes: [Operating System Roles and Services](../../../notes/os/os-fundamentals/os-roles-and-services.md)

</details>

### Question 2

Which statement accurately describes the OS as a resource manager?

- A. It runs on a dedicated processor so it never relinquishes control to user programs
- B. It manages main memory allocation entirely on its own without processor hardware support
- C. It executes like ordinary software on the processor and must frequently relinquish control, relying on the processor to regain it
- D. It is identical to the kernel, since the entire OS stays permanently resident in main memory

<details>
<summary>Answer</summary>

**C.** An OS is a program or suite of programs executed by the same processor as user software. It frequently gives up the CPU to let applications run and depends on the processor to return control to it.

A is false for standard systems. B misses that main memory allocation is controlled jointly by the OS and memory management hardware in the processor. D confuses the OS with the kernel: only the kernel (and portions currently in use) resides in main memory.

Notes: [Operating System Roles and Services](../../../notes/os/os-fundamentals/os-roles-and-services.md)

</details>

### Question 3

A single-CPU server keeps several jobs in memory so that when one job waits for I/O, the CPU switches to another job to avoid sitting idle. Which term best describes this design?

- A. Multiprogramming
- B. Multiprocessing
- C. Serial processing
- D. Simple batch processing

<details>
<summary>Answer</summary>

**A.** Multiprogramming divides a single CPU's time between more than one job in order to keep the CPU busy and improve throughput and resource utilization.

B is the common trap: multiprocessing uses *multiple* CPUs to run more than one job at the same time. C had no OS at all and ran one job at a time directly on the hardware. D groups similar jobs to run sequentially, rather than switching between multiple resident jobs.

Notes: [Evolution and Types of Operating Systems](../../../notes/os/os-fundamentals/evolution-of-os.md)

</details>

### Question 4

A time sharing system has 8 active users simultaneously requesting service. Ignoring OS overhead, what fraction of the effective computer capacity does each user see on average, and how does the goal of this system differ from plain multiprogramming?

- A. 1/8; both aim solely to minimize setup time between jobs
- B. Full capacity because each user has their own CPU; time sharing maximizes throughput
- C. 1/n where n is the number of CPUs; time sharing avoids context switching
- D. 1/8; multiprogramming aims to keep the CPU busy, whereas time sharing aims to give each user a quick response

<details>
<summary>Answer</summary>

**D.** With $n$ users actively requesting service, each receives on average $1/n$ of the effective capacity (here, $1/8$), not counting OS overhead. By switching rapidly between users, time sharing gives each the impression of having their own computer, focusing on responsiveness rather than only CPU utilization.

A describes a problem from serial processing. B describes dedicated hardware rather than time sharing. C wrongly ties the fraction to CPU count and contradicts how time sharing works (it relies on rapid switching).

Notes: [Evolution and Types of Operating Systems](../../../notes/os/os-fundamentals/evolution-of-os.md)

</details>

### Question 5

The OS needs to check whether a particular file exists, where it sits on secondary memory, and its current status. Which OS control structure stores this information?

- A. Memory tables
- B. I/O tables
- C. File tables
- D. Primary process table

<details>
<summary>Answer</summary>

**C.** File tables store information about the existence of files, their location on secondary memory, their current status and other attributes.

A is the closest distractor because memory tables also involve secondary memory, but memory tables track free and allocated *memory* (both main and secondary), not file metadata. B manages I/O devices and channels. D tracks active processes.

Notes: [OS Control Structures](../../../notes/os/os-fundamentals/os-control-structures.md)

</details>

### Question 6

What is the difference between the primary process table and a process control block (PCB)?

- A. The primary process table has one entry per process pointing to its process image, while the PCB holds that process's detailed attributes
- B. The primary process table tracks only blocked processes, while the PCB tracks running processes
- C. The primary process table lives in secondary memory, while the PCB tracks I/O channels
- D. There is no difference; the two terms describe the exact same structure

<details>
<summary>Answer</summary>

**A.** The primary process table has one entry for each process so the OS can locate it; each entry contains at least a pointer to a process image. The PCB stores that specific process's detailed attributes.

B is wrong because the table covers all managed processes, not just blocked ones. C mixes up process structures with I/O tables. D ignores the distinction between the index table and the per-process attribute record.

Notes: [OS Control Structures](../../../notes/os/os-fundamentals/os-control-structures.md)

</details>

### Question 7

A user application attempts to directly modify the program status word (PSW) control register without going through the OS. Why is this blocked on modern processors?

- A. The PSW can only be altered by the bootstrap program during startup
- B. The application must first request access through the file tables
- C. The PSW is read-only hardware that not even the OS can modify
- D. Altering a control register is a privileged instruction that is allowed only in kernel mode, protecting the OS and its tables

<details>
<summary>Answer</summary>

**D.** Most processors provide at least two execution modes—kernel mode (more-privileged) and user mode (less-privileged)—specifically to protect the OS and key OS tables from user programs. Reading or altering control registers such as the PSW and executing primitive I/O instructions are allowed only in kernel mode.

A and C are false: the OS routinely updates the PSW (for example, when changing mode during a system call). B is irrelevant to CPU privilege enforcement.

Notes: [Execution Modes and System Calls](../../../notes/os/os-fundamentals/execution-modes-and-system-calls.md)

</details>

### Question 8

A program calls a standard math helper function written inside its own source code, and then invokes a system call to open a file. Which statement correctly compares the two calls?

- A. Both calls switch the processor from user mode to kernel mode
- B. The math helper call stays in user mode, while the system call switches the PSW mode from user mode to kernel mode
- C. The system call stays in user mode, while the math helper call executes in kernel mode
- D. Whether the PSW mode changes depends on whether the call is for file system or scheduling services

<details>
<summary>Answer</summary>

**B.** An ordinary function call stays inside user mode. A system call is the interface for accessing OS services, and all system call routines execute in kernel mode, so invoking one changes the mode in the PSW from user mode to kernel mode. (Whether that bit flips `0 → 1` or `1 → 0` depends on the processor.)

A and C confuse ordinary calls with privileged transitions. D is wrong because all six types of system calls (file system, process, scheduling, IPC, socket and miscellaneous) execute in kernel mode.

Notes: [Execution Modes and System Calls](../../../notes/os/os-fundamentals/execution-modes-and-system-calls.md)

</details>

### Question 9

In an OS where virtually all OS functions execute within user processes, the running process invokes an OS routine. What happens?

- A. The mode context is saved and a mode switch occurs within the same process, with no process switch
- B. A full process switch moves the CPU to a separate OS system process
- C. The kernel executes outside of any process, replacing the user process table entry
- D. No context is saved and no privilege level changes

<details>
<summary>Answer</summary>

**A.** When OS software executes in the context of the user process, calling the OS saves the mode context and performs a mode switch (changing privilege level) within that same process. A process switch is not performed.

B describes a process-based OS, where OS functions run as separate system processes. C describes the separate kernel model. D is wrong because entering an OS routine still changes privilege level and requires saving the mode context.

Notes: [Execution of the Operating System](../../../notes/os/os-fundamentals/kernel-execution-models.md)

</details>

### Question 10

Which pair correctly matches an OS execution model with its defining characteristic?

- A. Separate kernel — OS is a collection of system processes running side by side with user processes
- B. Execution within user processes — kernel code runs completely outside any process
- C. Process-based OS — calling an OS routine never changes which process is running
- D. Process-based OS — OS is organized as separate system processes, encouraging modularity with minimal, clean interfaces

<details>
<summary>Answer</summary>

**D.** In a process-based OS, OS functions run as a collection of separate system processes. This encourages a modular design with minimal, clean interfaces between modules.

A swaps the definition of separate kernel with process-based OS. B swaps the definition of execution within user processes with separate kernel. C confuses a process-based OS with execution within user processes, where only a mode switch occurs.

Notes: [Execution of the Operating System](../../../notes/os/os-fundamentals/kernel-execution-models.md)

</details>

### Question 11

An OS uses a microkernel architecture. A third-party device driver crashes due to a memory bug. Why is this less likely to bring down the entire OS than in a monolithic kernel?

- A. In a microkernel, all device drivers are statically verified before boot
- B. In a microkernel, device drivers run in user mode rather than kernel mode, isolating the core microkernel
- C. In a microkernel, device drivers run directly above the hardware with full control of the processor
- D. In a microkernel, there is no memory protection, so crashes are silently ignored

<details>
<summary>Answer</summary>

**B.** In the microkernel architecture, only the microkernel runs in kernel mode directly above the hardware. Client processes and device drivers run in user mode and communicate via message passing through the microkernel, which improves reliability and fault isolation.

A is not a property of microkernels. C describes kernel-mode execution (as in a monolithic kernel). D is the opposite of how user-mode isolation works.

Notes: [Microkernels](../../../notes/os/os-fundamentals/microkernels.md)

</details>

### Question 12

What is the main trade-off of choosing a microkernel over a monolithic kernel?

- A. A microkernel is less portable and harder to extend
- B. A microkernel cannot support distributed systems or object-oriented OS designs
- C. A microkernel improves reliability, extensibility and modularity, but message passing between user-mode services adds performance overhead
- D. A microkernel puts more services into kernel mode, reducing interface uniformity

<details>
<summary>Answer</summary>

**C.** Microkernels offer uniform interfaces, extensibility, flexibility, portability, reliability, distributed system support and support for object-oriented OS designs. The cost is that moving services into user mode requires message passing through the microkernel, adding performance overhead compared with a monolithic kernel where most services run in kernel mode.

A and B contradict the listed advantages of microkernels. D describes the opposite of a microkernel's minimal core.

Notes: [Microkernels](../../../notes/os/os-fundamentals/microkernels.md)

</details>

## Part B: Interview questions

Answer each one aloud in about two minutes before you open the answer. Give yourself one mark per point covered.

### Question 13

Explain the difference between a mode switch and a process switch, and give an example of when each occurs.

<details>
<summary>Marking points</summary>

1. **Mode switch definition:** changes the privilege level of the CPU (between user mode and kernel mode) by updating the PSW, without changing which process is running.
2. **Process switch definition:** changes which process is currently executing on the CPU.
3. **Example of mode switch without process switch:** when a user program invokes a system call (or an OS routine runs within the user process), mode context is saved and control passes to kernel-mode code in the same process.
4. **Why the distinction matters:** dual-mode execution protects the OS and its control tables from user programs, while keeping OS routines inside the user process avoids the extra cost of a full process switch.

**Likely follow-up:** "Can a process switch happen without a mode switch?" Usually the OS kernel (in kernel mode) performs the process switch, so an executing user process first enters kernel mode via an interrupt or system call.

</details>

### Question 14

Walk through the three models of OS execution. When might a designer prefer a process-based OS over running OS functions inside user processes?

<details>
<summary>Marking points</summary>

1. **Separate kernel:** the kernel executes outside of any process; on an interrupt or supervisor call, mode context is saved and control transfers to the kernel.
2. **Within user processes:** virtually all OS software runs in the context of the calling user process, requiring only a mode switch and no process switch.
3. **Process-based OS:** the OS is structured as a collection of separate system processes alongside user processes.
4. **Why choose process-based:** it encourages a modular OS with minimal, clean interfaces between modules, making the system easier to organize, maintain and evolve compared with embedding OS functions inside every user process.

**Likely follow-up:** "How does this connect to the objectives of an OS?" Clean modular boundaries directly support the *ability to evolve* objective—developing, testing and introducing new system functions without interfering with service.

</details>

### Question 15

You are advising a team choosing between a microkernel and a monolithic kernel for a new OS where reliability and easy addition of new drivers matter most. Which would you recommend, what stays inside the kernel, and what cost should the team accept?

<details>
<summary>Marking points</summary>

1. **Recommendation:** a microkernel, because it keeps a small core and runs other services as modular extensions in user mode.
2. **What stays in kernel mode:** only essential functions—such as basic memory management, interprocess communication (IPC) and basic scheduling. Device drivers and other services run in user mode.
3. **Key benefits for this team:** higher reliability (a driver bug is isolated in user mode), extensibility, flexibility, portability, uniform interfaces, and support for distributed or object-oriented OS designs.
4. **Trade-off to accept:** services communicate by passing messages through the microkernel, which adds performance overhead compared with a monolithic kernel where most services execute directly in kernel mode.

**Likely follow-up:** "Why don't all general-purpose OSes use pure microkernels?" Because the repeated message-passing and mode-switch overhead hurts raw performance for tightly coupled OS services.

</details>

## Scoring

Part A is worth 12 marks and Part B is worth 12 marks.

| Score | Suggested next step |
| --- | --- |
| 20–24 | Move on to harder problems |
| 14–19 | Reread the notes linked from the questions you missed |
| Below 14 | Reread the topic, then re-attempt the quiz without looking at the notes |
