---
title: Deadlock Prevention
subject: os
topic: deadlocks
source: operating systems.pdf
source_pages: [36]
printed_pages: ["7.37"]
status: in_review
---

# Deadlock Prevention

There are three approaches to deal with deadlocks:

1. Deadlock prevention
2. Deadlock avoidance
3. Deadlock detection

The strategy of **deadlock prevention** is to design a system in such a way that the possibility of deadlock is excluded. There are two classes of deadlock prevention:

- **Indirect method:** Prevent the occurrence of one of three necessary conditions of deadlock, i.e., mutual exclusion, no pre-emption, and hold and wait.
- **Direct method:** Prevent the occurrence of circular wait.

## Mutual exclusion

This is supported by the OS.

> **[Added]** In general, this condition cannot be removed, because some resources (such as printers) are non-sharable by nature.

## Hold and wait

This condition can be prevented by requiring that a process request all of its required resources at one time, and blocking the process until all requests can be granted simultaneously.

But this prevention does not yield good results because:

- Long waiting time is required.
- Allocated resources are not used efficiently.
- A process may not know all the required resources in advance.

Advantages:

1. Works well for processes that perform a single burst of activity.
2. No pre-emption necessary.

## No pre-emption

Prevention strategies for "no pre-emption" are:

1. If a process that is holding some resources requests another resource that cannot be immediately allocated to it, then all resources currently being held are released and, if necessary, requested again together with the additional resources.
2. If a process requests a resource that is currently held by another process, the OS may pre-empt the second process and require it to release its resources. This technique works only when the two processes do not have the same priority.

Advantage: convenient when applied to resources whose state can be saved and restored easily.

Disadvantage: pre-empts more often than necessary.

## Circular wait

One way to ensure that this condition never holds is to impose a **total ordering of all resource types** and to require that each process requests resources in an increasing order of enumeration. That is, if a process has been allocated resources of type R, then it may subsequently request only those resources of types following R in the ordering.

Advantages:

1. Feasible to enforce via compile-time checks.
2. No run-time computation required.

Disadvantage:

1. Disallows incremental resource requests.

## Summary

Deadlock prevention strategies are conservative and undercommit resources.

| Condition | How it is prevented | Main drawback |
| --- | --- | --- |
| Mutual exclusion | **[Added]** Generally cannot be prevented | |
| Hold and wait | Request all resources at once | Long waits and poor resource use |
| No pre-emption | Release or take away held resources | Pre-empts more often than necessary |
| Circular wait | Request resources in increasing order | Disallows incremental requests |

## Key facts

- Preventing circular wait is the direct method. Preventing any of the other three is indirect.
- Ordering of resource types can be checked at compile time.

## Commonly confused

- **Prevention and avoidance:** prevention rules out one of the four conditions by design. Avoidance allows the first three conditions and checks each request at run time.

## Prerequisites

- [Deadlock Basics and Necessary Conditions](./deadlock-basics.md)
