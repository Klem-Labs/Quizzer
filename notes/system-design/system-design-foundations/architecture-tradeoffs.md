---
title: Architecture Trade-offs
subject: system-design
topic: system-design-foundations
source: "System Design Interview (Alex Xu); Designing Data-Intensive Applications (Kleppmann)"
source_pages: ["SDI 13", "SDI 35", "SDI 40", "DDIA 37", "DDIA 38", "DDIA 109", "DDIA 110", "DDIA 111", "DDIA 348", "DDIA 349", "DDIA 350", "DDIA 351"]
printed_pages: ["15", "16", "87", "88", "89", "326", "327", "328", "329"]
status: in_review
---

# Architecture Trade-offs

> **Interview focus:** There is no "best" architecture. You are scored on naming two options, the cost of each, and why **this** problem favours one.

Buying a house near work or a bigger one far away: neither is wrong. What matters is knowing what you give up. Architecture works the same way, and most interview follow-ups ("why not X?") test one of the five trade-offs below.

## 1. OLTP or OLAP

| | OLTP (transactions) | OLAP (analytics) |
| --- | --- | --- |
| Typical question | "Show order 4812" | "Revenue per store in January?" |
| Reads | A few rows, by key | Millions of rows, aggregated |
| Writes | Small, random, low latency | Bulk loads or event streams |
| Users | Customers, through an app | Analysts, for decisions |
| Data | Latest state | History of events |
| Size | GB to TB | TB to PB |

Running a heavy report on the live database can slow down checkout for real customers. So companies copy the data into a separate **data warehouse**. See [OLAP and Data Warehousing](../databases-and-storage/olap-and-data-warehousing.md).

## 2. Single node or distributed

A single machine is simpler: no network faults, easy transactions, easy debugging. Go distributed when you have a reason:

- **Scale:** the data or load does not fit on one machine.
- **Availability:** one machine dying must not stop the service.
- **Latency:** users are far away, so data must sit near them.

The price is **partial failure**, where some parts work and others do not (see [Clocks, Pauses and Partial Failures](../distributed-systems-and-building-blocks/clocks-pauses-and-partial-failures.md)). Stateless services are easy to spread out. Databases are not. A few strong machines are often simpler and cheaper than many small ones.

## 3. Monolith or microservices

**[Added]** A **monolith** is one deployable unit. **Microservices** split it into small services that are deployed separately and talk over the network.

| | Monolith | Microservices |
| --- | --- | --- |
| Calls between modules | Function calls: fast, reliable | Network calls: can be slow or fail |
| Transactions | One database, ACID | Sagas and eventual consistency |
| Deploys | All together | Each team on its own |
| Scaling | Whole app at once | Only the hot service |
| Debugging | One stack trace | Needs distributed tracing |
| Best for | Small team, young product | Many teams, clear boundaries |

Microservices mainly solve an **organisation** problem: many teams blocking each other. A good default is a **modular monolith**. Split out a service when it needs its own scaling, its own release pace or its own team.

> A "distributed monolith" is the worst of both: services that must always be deployed together and share one database.

## 4. Cloud or self-hosted

**[Added]**

| | Managed cloud service | Self-hosted |
| --- | --- | --- |
| Start | Minutes | Weeks, plus expertise |
| Variable load | Pay for what you use | You own the peak capacity |
| Steady, huge load | Can be expensive | Often cheaper |
| Control | Limited tuning and visibility | Full |
| Risk | Vendor lock-in, provider outages | You are on call for everything |

Ask: is running this system something that makes our business better than others? If not, renting it is usually sensible.

## 5. Consistency or availability (CAP)

Suppose two data centers each hold a copy of the data, and the link between them breaks. A write reaches data center A. What should B do when asked for that value?

- **Refuse to answer** until the link is back. The data stays consistent, but B is unavailable. This is called **CP**.
- **Answer with what it has**, possibly old. B stays available, but is not consistent. This is called **AP**.

That is all CAP says: **when a network partition happens, choose consistency or availability.** "Pick 2 of 3" is misleading, because partitions are not optional. They happen to you.

CAP is narrow. Its "C" means linearizability only (see [Consistency Models and Ordering](../distributed-systems-and-building-blocks/consistency-models-and-ordering.md)), and it covers only partitions, not slow networks or dead nodes.

**[Added]** **PACELC** fills the gap: if **P**artitioned, choose **A** or **C**; **E**lse, choose **L**atency or **C**onsistency. The second half matters every day. Strong consistency needs replicas to talk before answering, so it is slower **even when nothing is broken**.

| Need | Lean towards | Why |
| --- | --- | --- |
| Bank balance, last seat, unique username | Consistency | A wrong answer costs more than an error |
| Likes, feeds, product views | Availability and latency | A slightly old count harms nobody |

**[Added]** Choose **per feature**, not per system. An online shop can accept stale reviews and still insist on correct payments.

## How to say it in an interview

**[Added]** Use one sentence: "I'd choose **X** because the requirement is **R**. It costs us **C**, which is fine here. If **T** changes, I'd move to **Y**."

## Key facts

- OLTP reads a few rows by key. OLAP scans many rows to aggregate them.
- Distribute a system for scale, availability or latency. Otherwise one node is simpler.
- Microservices trade function calls and ACID transactions for independent deploys and scaling.
- CAP only says that during a network partition you choose consistency or availability.
- Strong consistency costs latency even when the network is healthy.
- Choose consistency per feature, not for the whole product.

## Commonly confused

- **CAP consistency vs ACID consistency:** In CAP it means linearizability, so replicas act like one copy. In ACID it means a transaction keeps the data's rules true.
- **CAP vs PACELC:** CAP covers only the partition case. PACELC adds the latency or consistency choice in normal operation.
- **Network partition vs data partition:** The first is a broken link between nodes. The second is a deliberate split of data, also called sharding.
- **Modular monolith vs microservices:** Both have clear modules. Only microservices run and deploy them separately.

## Prerequisites

- [Scaling from Zero to Millions of Users](./scaling-zero-to-millions.md)
- [Reliability, Scalability and Maintainability](./reliability-scalability-maintainability.md)
