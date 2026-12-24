# Threads Quiz: Medium

Interview preparation quiz based on the [threads notes](../../../notes/os/threads/).

- **Part A:** 12 multiple-choice questions, one correct option each, 1 mark each.
- **Part B:** 3 interview questions to answer aloud, 4 marks each.
- **Suggested time:** 30 minutes.

## Part A: Multiple choice

### Question 1

Two threads belong to the same process. Thread 1 allocates an object on the heap and declares a local variable `x` inside a function. Which statement is correct?

- A. Thread 2 can access both the heap object and `x` directly, because they share the same stack
- B. Thread 2 can access the heap object directly, while `x` lives on Thread 1's private stack
- C. Neither can be accessed by Thread 2, because each thread has its own address space
- D. Thread 2 can access `x` directly, while the heap is private to Thread 1

<details>
<summary>Answer</summary>

**B.** Threads of the same process share the code section, data section, heap and OS resources (such as open files). Each thread has its own thread ID, program counter, register set and execution stack.

A gets the stack wrong: each thread has a separate stack for its own function calls and local variables. C describes separate processes, not threads. D swaps the heap and the stack.

Notes: [Threads and Multithreading](../../../notes/os/threads/thread-basics.md)

</details>

### Question 2

Why is context switching between two threads of the same process faster than switching between two different processes?

- A. Threads do not need a program counter or registers saved during a switch
- B. Threads share the same address space and OS resources, so the OS does not need to switch those
- C. Threads always run in user space, so no scheduler is involved
- D. Threads cannot block for I/O, so switches happen only when a thread finishes

<details>
<summary>Answer</summary>

**B.** Because threads within one process share its address space and resources, switching between them requires less bookkeeping than switching between processes. That is also why creating and terminating a thread is more economical.

A is false: each thread has its own program counter and register set, which must be saved and restored. C is false for kernel-level threads. D is false: threads can block for events and I/O just like processes.

Notes: [Threads and Multithreading](../../../notes/os/threads/thread-basics.md)

</details>

### Question 3

A process has three threads: T1 is running, T2 is ready and T3 is blocked waiting for disk I/O. The OS decides to swap this process out to disk because main memory is overcommitted. What happens to the thread states?

- A. Only T3 is suspended, because it is already blocked
- B. Each thread moves to its own independent suspend state
- C. All three threads are swapped out together, because threads do not have a suspend state of their own
- D. T1 stays in memory to keep running while T2 and T3 are swapped out

<details>
<summary>Answer</summary>

**C.** Threads have three key states: running, ready and blocked. They have no suspend state of their own, because suspending is a process-level operation — swapping out a process swaps out its address space and all of its threads.

A, B and D assume threads can be swapped out independently of their parent process, which cannot happen when they share one address space.

Notes: [Threads and Multithreading](../../../notes/os/threads/thread-basics.md)

</details>

### Question 4

A developer argues: "Since threads share memory inside one process, they are both safer and faster than separate processes." What is the best correction?

- A. They are slower than processes, though sharing memory makes them safer
- B. Sharing memory speeds up communication and creation, but it lowers isolation: one thread can overwrite another thread's stack
- C. Interprocess communication between separate processes is cheaper because they do not share memory
- D. Separate processes and threads have the same security risk because they both share the heap

<details>
<summary>Answer</summary>

**B.** Resource sharing is a double-edged sword. It makes communication and thread management economical, but threads cooperate within a single address space, so one thread can corrupt another thread's stack.

C reverses the actual reason: IPC between processes is expensive *because* they do not share memory by default. D is wrong because separate processes do not share a heap.

Notes: [Threads and Multithreading](../../../notes/os/threads/thread-basics.md)

</details>

### Question 5

A multithreaded application uses pure user-level threads (ULTs) and runs on a four-core CPU. It spawns four CPU-bound threads and no other process is ready. One thread makes a blocking system call. What happens?

- A. The four threads run in parallel on the four cores; when one blocks, the other three keep running
- B. The application uses only one core at a time, and when one thread blocks, the entire process blocks
- C. The application uses only one core at a time, but the thread library switches to another ready thread when the blocking call runs
- D. The kernel detects the blocking call and moves the other three threads to the remaining cores

<details>
<summary>Answer</summary>

**B.** With pure ULTs, the kernel is unaware of the threads and sees only a single process. It cannot schedule multiple threads across the four cores simultaneously, and when one thread issues a blocking system call, the kernel blocks the entire process.

C misses that the thread library never gets control back while the process is blocked in the kernel. A and D describe kernel-level thread behaviour.

Notes: [User-Level and Kernel-Level Threads](../../../notes/os/threads/user-and-kernel-level-threads.md)

</details>

### Question 6

What is the main disadvantage of pure kernel-level threads (KLTs) compared with pure user-level threads?

- A. KLTs cannot take advantage of multiple processors
- B. If one KLT blocks on a system call, all other threads in the same process are blocked
- C. Switching between two KLTs in the same process requires a mode switch to the kernel
- D. Kernel routines themselves cannot be multithreaded

<details>
<summary>Answer</summary>

**C.** Because the kernel creates, schedules and manages KLTs, transferring control from one thread to another inside the same process requires entering kernel mode. That makes KLT creation and switching slower than ULT management in user space.

A, B and D are all false — they actually state the exact *advantages* of KLTs.

Notes: [User-Level and Kernel-Level Threads](../../../notes/os/threads/user-and-kernel-level-threads.md)

</details>

### Question 7

A server must handle many concurrent requests on a multi-core machine. Requests frequently block on disk I/O, and the team also wants fast thread creation and application-specific scheduling. Which threading approach best fits these requirements?

- A. Pure user-level threads
- B. Pure kernel-level threads
- C. Combined approach
- D. Single-threaded process per request

<details>
<summary>Answer</summary>

**C.** In the combined approach, user-level threads map through a thread library to multiple kernel-level threads. Multiple threads from the same application can run in parallel across cores, and a blocking system call does not have to block the entire process, while still keeping much of the flexibility and speed of user-space management.

A fails on both parallelism and blocking calls. B meets parallelism and non-blocking goals, but gives up fast user-space creation and application-specific scheduling. D loses the economy and resource sharing of threads.

Notes: [User-Level and Kernel-Level Threads](../../../notes/os/threads/user-and-kernel-level-threads.md)

</details>

### Question 8

A candidate says: "Linux is many-to-one, so all of a process's user threads must share a single kernel thread." What is wrong with this statement?

- A. Nothing; Linux does not support kernel-level threads
- B. The candidate is confusing the two uses of "many-to-one": Linux allows many threads per process, but maps each user thread to its own kernel thread (one-to-one)
- C. Linux is one-to-many, where a single thread migrates across processes
- D. Linux is one-to-one for threads-to-processes, meaning each thread is a separate process with its own address space

<details>
<summary>Answer</summary>

**B.** "Many-to-one" is used in two different senses:

- **Threads to processes:** Linux is *many-to-one* (multiple threads can live in one process's address space).
- **User threads to kernel threads:** Linux is *one-to-one* (each user thread has a corresponding kernel thread).

The candidate mixed up the two definitions. C describes Emerald, and D describes traditional UNIX.

Notes: [User-Level and Kernel-Level Threads](../../../notes/os/threads/user-and-kernel-level-threads.md)

</details>

### Question 9

A single process executes three consecutive `fork()` calls with no branching on the return value, and none of them fail. How many total processes exist at the end, and what value does `fork()` return to the child?

- A. 6 total processes; child receives its parent's PID
- B. 8 total processes; child receives 0
- C. 7 total processes; child receives 0
- D. 8 total processes; child receives its own PID

<details>
<summary>Answer</summary>

**B.** After $n$ consecutive `fork()` calls with no branching, there are $2^n$ total processes, of which $2^n - 1$ are new. For $n = 3$, that is $2^3 = 8$ total processes (7 newly created). In each call, `fork()` returns **0** to the child and the **child's PID** to the parent (or a negative value to the parent on failure).

C gives the number of *new* processes, not the total. A uses $2n$ instead of $2^n$. D confuses the return value given to the parent with the one given to the child.

Notes: [Threading Issues](../../../notes/os/threads/threading-issues.md)

</details>

### Question 10

One thread in a four-thread process calls `fork()`, and the new child process immediately calls `exec()` to load a different program. Which statement is correct?

- A. `fork()` must duplicate all four threads, or `exec()` will fail
- B. `exec()` replaces only the thread that called it; the other three threads keep running the old program
- C. Duplicating only the calling thread is enough during `fork()`, because `exec()` replaces the entire process including all its threads
- D. `exec()` creates a brand-new process and leaves the child running the old program

<details>
<summary>Answer</summary>

**C.** When a thread invokes `fork()`, UNIX has two options: duplicate all threads, or duplicate only the calling thread. If `exec()` is called immediately afterwards, duplicating only the calling thread is sufficient because `exec()` replaces the entire process's memory space, including all threads.

A is unnecessarily expensive for this pattern. B is wrong because `exec()` replaces the whole process, not one thread. D confuses `exec()` with `fork()`: `exec()` creates no new process.

Notes: [Threading Issues](../../../notes/os/threads/threading-issues.md)

</details>

### Question 11

A worker thread is updating a shared data structure in memory when the main thread needs to stop it before it finishes. Which cancellation mode should be used, and why?

- A. Asynchronous cancellation, because it waits for the worker to reach a safe checkpoint
- B. Deferred cancellation, because the target thread periodically checks whether it should terminate and can shut down in an orderly fashion
- C. Asynchronous cancellation, because it guarantees the shared data structure stays consistent
- D. Deferred cancellation, because the main thread immediately kills the target thread without notifying it

<details>
<summary>Answer</summary>

**B.** In deferred cancellation, the target thread periodically checks a flag to see if it should terminate, giving it a chance to finish critical updates and exit cleanly.

A and D swap the two definitions. C is backwards: asynchronous cancellation terminates the target thread immediately, which can leave shared data in an inconsistent state.

Notes: [Threading Issues](../../../notes/os/threads/threading-issues.md)

</details>

### Question 12

Why does a multithreaded program need synchronization mechanisms even though all threads belong to the same process?

- A. Because threads have separate address spaces that can drift out of sync
- B. Because threads share the same address space and OS resources, so one thread modifying a resource affects the other threads
- C. Because the kernel cannot schedule threads without a lock
- D. Because `fork()` automatically shares all local variables across threads

<details>
<summary>Answer</summary>

**B.** Threads share the process's memory and resources such as open files. Any change made by one thread changes the environment seen by the other threads, so the same synchronization techniques used for processes are needed to coordinate access.

A describes separate processes, not threads. C confuses CPU scheduling with application-level synchronization. D is false: `fork()` creates a copy of the address space for a new process, and local variables are on private stacks.

Notes: [Threading Issues](../../../notes/os/threads/threading-issues.md)

</details>

## Part B: Interview questions

Answer each one aloud in about two minutes before you open the answer. Give yourself one mark per point covered.

### Question 13

You are building a web server that runs on a multi-core machine and handles many requests that frequently block on disk and network I/O. Compare user-level threads, kernel-level threads and the combined approach for this workload.

<details>
<summary>Marking points</summary>

1. **User-level threads (ULTs):** fast to create and switch with no mode switch, and allow application-specific scheduling. However, a single blocking system call blocks the entire process, and pure ULTs cannot run across multiple cores.
2. **Kernel-level threads (KLTs):** solve both problems — one blocked thread does not stop others in the process, and the kernel can schedule threads across multiple cores. The cost is slower creation and a mode switch to the kernel on every thread switch.
3. **Combined approach:** maps user threads to multiple kernel threads. It gives parallel execution on multiple cores and avoids whole-process blocking while retaining much of the speed and flexibility of user-space management.
4. **Recommendation:** reject pure ULTs for this server because of blocking I/O and multi-core needs; prefer KLTs for simplicity or the combined approach when high thread counts make kernel overhead noticeable.

**Likely follow-up:** "When would pure user-level threads still be a good choice?" For compute-only workloads on a single core where blocking system calls are avoided, or on an OS that does not natively support threads.

</details>

### Question 14

A thread inside a multithreaded process calls `fork()` and then `exec()`. Explain what happens step by step, including the return values of `fork()` and the design choice UNIX must make when cloning a multithreaded process.

<details>
<summary>Marking points</summary>

1. **`fork()` return values:** creates a duplicate child process with a copy of the address space. Both continue from the instruction after `fork()`: the child gets **0**, the parent gets the **child's PID** (or a negative value on failure, with no child created).
2. **Two `fork()` designs for threads:** UNIX can either duplicate all threads of the process or duplicate only the thread that called `fork()`.
3. **Why calling-thread-only works here:** if the child calls `exec()` immediately after `fork()`, duplicating the other threads is wasted work because they are about to be discarded.
4. **What `exec()` does:** it does not create a new process; it replaces the entire process's memory space — including all threads — with the new program.

**Likely follow-up:** "When would you need `fork()` to duplicate all threads?" When the child does *not* call `exec()` and continues executing as a full copy of the multithreaded parent process.

</details>

### Question 15

You are designing a GUI application that needs to stay responsive while processing thousands of files in the background and also allowing the user to click **Cancel**. Why would you use threads rather than separate processes, and what threading issues do you need to handle?

<details>
<summary>Marking points</summary>

1. **Why threads over processes:** responsiveness (the UI thread stays active while the worker thread runs), economy (faster to create, switch and terminate than processes), and resource sharing (both threads access the same address space and data without expensive IPC).
2. **What is private vs shared:** the UI and worker threads share code, data, heap and open files, while each keeps its own program counter, register set and execution stack.
3. **Synchronization and safety:** because they share memory, any updates to shared state (like progress counters or file lists) need synchronization. A bug in one thread can even overwrite another thread's stack.
4. **Cancellation:** use **deferred cancellation** rather than asynchronous cancellation so the worker thread checks periodically for the cancel request, finishes cleanly and does not leave shared data or open files in an inconsistent state.

**Likely follow-up:** "What happens if this application runs on a single-core CPU?" The OS still interleaves the threads so the UI stays responsive when the worker blocks or its time slice expires, even though they do not run in true parallel.

</details>

## Scoring

Part A is worth 12 marks and Part B is worth 12 marks.

| Score | Suggested next step |
| --- | --- |
| 20–24 | Move on to harder problems |
| 14–19 | Reread the notes linked from the questions you missed |
| Below 14 | Reread the topic, then redo the worked examples by hand |
