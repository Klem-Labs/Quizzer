---
title: Clocks, Pauses and Partial Failures
subject: system-design
topic: distributed-systems-and-building-blocks
source: "Designing Data-Intensive Applications (Kleppmann)"
source_pages: [300, 301, 302, 303, 304, 305, 306, 307, 308, 309, 310, 311, 312, 313, 314, 315, 316, 317, 318, 319, 320, 321, 322, 323, 324]
printed_pages: ["278", "279", "280", "281", "282", "283", "284", "285", "286", "287", "288", "289", "290", "291", "292", "293", "294", "295", "296", "297", "298", "299", "300", "301", "302"]
status: in_review
---

# Clocks, Pauses and Partial Failures

> **Interview focus:** "Is a Redis lock with a timeout safe?" Not by itself. Explain the **process pause** and the **fencing token**. Also, why timestamps cannot be trusted to order events.

Two friends with wrong watches argue about who arrived first. Neither can prove it. Computers have the same problem: each has its own clock, each is a bit wrong, and none of them **knows** how wrong.

## Two kinds of clocks

| | Time-of-day clock | Monotonic clock |
| --- | --- | --- |
| Tells you | The date and time | How much time has **passed** |
| Can jump back? | **Yes**, when it is corrected | No |
| Compare between machines? | Roughly | **Never**, the number means nothing elsewhere |
| Use for | "Posted on 4 December" | Timeouts, measuring durations |
| In code | `Date.now()`, `time.time()` | `performance.now()`, `time.monotonic()` |

**A classic bug:** measuring a duration with the wall clock. The clock is corrected in between, and a request took "−200 ms".

## How wrong are clocks?

- A quartz clock **drifts**. Google assumes 200 parts per million: 6 ms if you sync every 30 seconds, or 17 seconds if you sync once a day.
- **NTP** corrects clocks over the network, so it is only as good as the network. Expect an error of tens of milliseconds over the internet, and more under load.
- **Leap seconds** have crashed large systems. Many providers now **smear** the extra second over a day.
- On phones, users set the clock to whatever they like.

The dangerous part is that nothing crashes. Data just disappears quietly.

## Why timestamps cannot order events

Node 1's clock is a few milliseconds fast.

| Real order | Write | Timestamp |
| --- | --- | --- |
| First | `x = 1`, on node 1 | 42.004 |
| Second | `x = 2`, on node 2 | 42.003 |

With **last write wins**, `x = 1` stays and the newer write is thrown away. Nobody gets an error.

Use **logical clocks** instead, which count events rather than seconds (see [Consistency Models and Ordering](./consistency-models-and-ordering.md)).

**The honest clock.** Google Spanner's TrueTime returns an **interval**: "it is between A and B". If two intervals do not overlap, the order is certain. Spanner waits out the uncertainty before it commits, about 7 ms, with GPS receivers and atomic clocks in each data center to keep it small.

## Processes stop without noticing

A program can be paused at **any** line, for a long time:

- garbage collection that stops everything
- a virtual machine being moved to another host
- the OS switching to another process, or swapping memory to disk ([Thrashing and Load Control](../../os/virtual-memory/thrashing-and-load-control.md))
- someone closing the laptop

When it wakes up, it **continues as if nothing happened**. It does not know that 15 seconds are gone.

## The lock that was not

A client takes a lock with a 10-second limit (a **lease**), so that a crashed client does not hold it forever. Then it is paused for 15 seconds.

![Client 1 pauses, its lock expires, client 2 gets token 34, and the late write with token 33 is refused](./assets/fencing-token.svg)

Checking "do I still have the lock?" just before writing does not help. The pause can come **between** the check and the write.

**The fix is a fencing token:**

1. The lock service gives a **number that always grows** with each lock: 33, then 34.
2. The client sends the number with every write.
3. The **storage** remembers the highest number and **refuses** anything lower.

The protection is in the storage, not in the client. ZooKeeper's `zxid` or etcd's revision can serve as the token. In a database, a conditional update does the same job: `UPDATE ... WHERE fence <= 34`.

**[Added]** So a plain Redis lock is fine for **saving work** (avoid doing a job twice). For **correctness** (never charge twice), add a fencing token or a unique constraint.

## Truth is what the majority says

A node may be healthy, yet nobody can hear it. If the others declare it dead, **it is dead**, whatever it believes. One node cannot trust its own judgement.

So decisions need a **quorum**, usually more than half. There can be only one majority at a time, so there cannot be two conflicting decisions. That is the basis of [consensus](./consensus-and-coordination.md).

## Nodes that lie

So far nodes were slow or dead, but **honest**. A **Byzantine fault** is a node that sends wrong or hostile messages. Protection against this is needed for aircraft and public blockchains, where the participants do not trust each other.

In your own data center, you normally assume there are none. It would not stop a bug either, as all nodes run the same code. But do **validate input** from users and use checksums.

## Models and promises

When people prove an algorithm correct, they state assumptions:

| | Assumption |
| --- | --- |
| **Synchronous** | Delays have a known limit. Not realistic |
| **Partially synchronous** | Mostly well behaved, sometimes not. **Realistic** |
| **Asynchronous** | No assumption about time at all |

- **Safety:** nothing bad ever happens ("no two clients get the same token"). Must **always** hold.
- **Liveness:** something good happens **eventually** ("you will get an answer"). May need conditions, such as a majority being alive.

## Key facts

- Use a monotonic clock for durations and a time-of-day clock for dates.
- Clock skew between machines makes timestamps unsafe for ordering events.
- Last write wins with physical clocks can silently lose newer data.
- A process can pause at any moment and not notice.
- A lease alone does not guarantee exclusive access. A fencing token checked by the storage does.
- A node must accept the decision of the majority, even about its own status.
- A Byzantine fault means a node behaves wrongly or dishonestly.

## Commonly confused

- **Time-of-day vs monotonic clock:** The first gives the date and can jump. The second only measures elapsed time and never goes back.
- **Lease vs fencing token:** A lease is a lock that expires. A fencing token lets storage refuse a holder whose lease has expired.
- **Clock skew vs clock drift:** Skew is the difference between two clocks now. Drift is how fast a clock moves away from the right time.
- **Safety vs liveness:** Safety means nothing bad happens. Liveness means something good eventually happens.
- **Crash fault vs Byzantine fault:** A crashed node stops. A Byzantine node keeps talking, but cannot be trusted.

## Prerequisites

- [Resilience and Fault Tolerance](../monitoring-and-resilience/resilience-and-fault-tolerance.md)
- [Replication](../distributed-data/replication.md)
- [Process Switching and Mode Switching](../../os/processes/process-switching.md)
