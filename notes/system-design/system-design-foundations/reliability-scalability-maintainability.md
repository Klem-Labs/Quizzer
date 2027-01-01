---
title: Reliability, Scalability and Maintainability
subject: system-design
topic: system-design-foundations
source: "System Design Interview (Alex Xu); Designing Data-Intensive Applications (Kleppmann)"
source_pages: ["SDI 47", "DDIA 26", "DDIA 27", "DDIA 28", "DDIA 29", "DDIA 30", "DDIA 31", "DDIA 32", "DDIA 33", "DDIA 34", "DDIA 35", "DDIA 36", "DDIA 37", "DDIA 38", "DDIA 39", "DDIA 40", "DDIA 41", "DDIA 42"]
printed_pages: ["4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20"]
status: in_review
---

# Reliability, Scalability and Maintainability

> **Interview focus:** Turning vague words into numbers. "It should be fast and reliable" is weak. "p99 under 300 ms at 10k QPS, 99.9% availability" is what interviewers want to hear.

Every design is judged on three questions. Does it keep working when things break (**reliability**)? Does it keep up when load grows (**scalability**)? Can people still change it in two years (**maintainability**)?

## Reliability

A **fault** is one part misbehaving. A **failure** is the whole system no longer serving the user. You cannot stop faults, so you build systems where faults do not become failures. That is **fault tolerance**.

| Fault type | Example | Typical defence |
| --- | --- | --- |
| **Hardware** | Disk dies, power is cut | Redundant parts, then redundant machines |
| **Software** | A bad input crashes every instance, a runaway process eats memory | Testing, process isolation, crash and restart, monitoring |
| **Human** | A wrong config is pushed | Sandboxes, gradual rollout, fast rollback, good interfaces |

**Quick math:** disks have a mean time to failure of roughly 10 to 50 years. With 10,000 disks, that is about **one dead disk per day**. At scale, rare events become daily events.

Hardware faults are mostly **independent**. Software faults are **correlated**: the same bug hits every node at once, so they often cause bigger outages. One study of large internet services found operator configuration errors to be the leading cause of outages, with hardware playing a role in only 10 to 25% of them.

Some teams trigger faults on purpose, for example by killing random processes in production as Netflix's Chaos Monkey does. It keeps the recovery code exercised.

## Scalability

"X is scalable" means nothing by itself. Ask: **if load grows in this particular way, what are our options?**

### Describe the load

Pick **load parameters** that match the system: requests per second, read/write ratio, active users, cache hit rate. Sometimes the average hides the real problem. For Twitter, the parameter that matters is **followers per user**, because one post may have to reach millions of timelines (see [Design a News Feed System](../case-studies-social-and-realtime/news-feed-system.md)).

### Describe the performance

- **Throughput:** records or requests handled per second. This matters most for batch jobs.
- **Response time:** what the client sees, including network and queueing delay. This matters most for online systems.

Response time is a **distribution**, not a number. Sort all the requests from fastest to slowest:

| Percentile | Meaning | If p95 = 1.5 s |
| --- | --- | --- |
| **p50 (median)** | Half the requests are faster | The typical experience |
| **p95** | 95 of 100 are faster | 5 in 100 take 1.5 s or more |
| **p99** | 99 of 100 are faster | The slow tail starts to hurt |
| **p999** | 999 of 1,000 are faster | Often your heaviest, most valuable users |

The **mean** is a poor guide, because it does not tell you how many users had a slow response.

### Why tails grow: fan-out

One page load may call many backends in parallel, and it waits for the **slowest** one.

**[Added]** Suppose each call is slow 1% of the time and the page makes 100 calls:

$$P(\text{page is slow}) = 1 - 0.99^{100} \approx 63\%$$

A "1 in 100" problem in one service has become the normal experience for users. This is **tail latency amplification**.

Two measurement traps:

- **Measure on the client side.** A few slow requests hold up the ones queued behind them (**head-of-line blocking**), and the server's own timer may not see that wait.
- **Never average percentiles** from several machines. Add the histograms and recompute.

### Cope with the load

Scale up, scale out, or mix both. Stateless services are easy to spread out. Stateful data systems are much harder, so the traditional advice is to keep the database on one node until cost or availability forces you to split it. An **elastic** system adds machines by itself, which suits unpredictable load. Manual scaling is simpler and brings fewer surprises.

An architecture that fits one load rarely fits ten times that load. Plan to rethink it at each order of magnitude.

## Maintainability

Most of the cost of software comes after launch. Three goals help:

- **Operability:** make life easy for operations. Good monitoring, no dependence on any single machine, predictable behaviour.
- **Simplicity:** remove **accidental complexity**, the kind that comes from the implementation and not from the problem. Good abstractions are the main tool.
- **Evolvability:** make change easy, because requirements will change.

## SLI, SLO and SLA

| Term | Question it answers | Example |
| --- | --- | --- |
| **SLI** (indicator) **[Added]** | What do we measure? | Share of requests served in under 300 ms |
| **SLO** (objective) | What is our target? | 99.9% of them, over 30 days |
| **SLA** (agreement) | What did we promise customers? | Below 99.5%, they get a refund |

**[Added]** Keep the SLO stricter than the SLA, so that you react before you owe anyone money. The gap between 100% and the SLO is the **error budget**: 99.9% over 30 days allows about 43 minutes of downtime. If the budget is spent, slow down risky releases.

| Availability | Downtime per day | Downtime per year |
| --- | --- | --- |
| 99% | 14.4 minutes | 3.65 days |
| 99.9% | 1.44 minutes | 8.77 hours |
| 99.99% | 8.64 seconds | 52.6 minutes |
| 99.999% | 864 ms | 5.26 minutes |

**[Added]** Availability multiplies along a chain. If a request needs three services at 99.9% each, you get $0.999^3 \approx 99.7\%$. Two independent replicas, where either can serve, give $1 - 0.001^2 = 99.9999\%$. Real replicas share networks, code and config, so expect less.

## Key facts

- A fault is a component misbehaving. A failure is the whole system stopping its service.
- Software faults are correlated across nodes, so they usually hurt more than hardware faults.
- Report response time as percentiles (p50, p95, p99), not as a mean.
- A request that fans out to many backends is as slow as its slowest call.
- Percentiles from different machines cannot be averaged. Combine the histograms.
- 99.9% availability allows about 8.77 hours of downtime a year, and 99.99% about 53 minutes.
- Serial dependencies multiply availability down. Redundancy multiplies failure probability down.

## Commonly confused

- **Fault vs failure:** A fault is local and can be tolerated. A failure is visible to the user.
- **Latency vs response time:** Strictly, latency is the time a request waits to be handled. Response time is everything the client sees: waiting, processing and network.
- **SLO vs SLA:** An SLO is an internal target. An SLA is a contract with consequences.
- **Reliability vs availability:** Reliability is doing the right thing. Availability is being up to answer. A system can be up and return wrong data.

## Prerequisites

- [Scaling from Zero to Millions of Users](./scaling-zero-to-millions.md)
