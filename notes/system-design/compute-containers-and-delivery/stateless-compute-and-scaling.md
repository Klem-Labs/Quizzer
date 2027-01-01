---
title: Stateless Compute and Scaling
subject: system-design
topic: compute-containers-and-delivery
source: "System Design Interview (Alex Xu); Designing Data-Intensive Applications (Kleppmann)"
source_pages: ["SDI 13", "SDI 14", "SDI 15", "SDI 26", "SDI 27", "SDI 28", "DDIA 37", "DDIA 38"]
printed_pages: ["15", "16"]
status: in_review
---

# Stateless Compute and Scaling

> **Interview focus:** What does "stateless" really mean, where does the state go, and what makes autoscaling react too late?

At a bank with many counters, you may go to **any** free clerk, because your account is in the computer and not in the clerk's head. If only "your" clerk knew your balance, you would wait for that one person, and panic when they fell ill. A **stateless server** is the clerk with the computer.

## Stateful and stateless

| | Stateful server | Stateless server |
| --- | --- | --- |
| Remembers you between requests | Yes, in its own memory or disk | No |
| A request can go to | Only **your** server (sticky) | **Any** server |
| A server dies | Its users lose their session | Nobody notices |
| Adding a server | Old users do not move to it | It helps at once |
| Deploying | Slow and careful | Replace at any time |

Stateless does not mean that there is no state. It means the state lives **somewhere else**:

| State | Move it to |
| --- | --- |
| Login session | Redis, or a signed token ([Authentication and Sessions](../authentication-and-security/authentication-and-sessions.md)) |
| Uploaded files | [Object storage](../databases-and-storage/object-and-blob-storage.md) |
| Shopping cart | Database or Redis |
| Background jobs in memory | A [queue](../queues-and-stream-processing/message-queues-and-pubsub.md) |
| Scheduled tasks | One scheduler, or a lock, so that 10 servers do not send 10 emails |

A small local cache is fine, as long as losing it costs only speed.

**The test:** can you switch off any server at any moment, and nobody loses anything? If yes, it is stateless.

## Bigger machine or more machines

| | Vertical (scale up) | Horizontal (scale out) |
| --- | --- | --- |
| How | A larger server | More servers and a load balancer |
| Limit | The largest machine you can buy | Practically none for stateless work |
| Failure | Everything is down | One of many is down |
| Complexity | None | You need statelessness |
| Good for | Databases, early days | Web and API servers |

Scaling stateless servers is easy. Scaling **stateful** systems is hard, so many teams keep the database on one strong machine as long as possible, and scale out only the web tier. That is sound advice, not laziness.

**[Added]** **Why two servers are the minimum:** suppose each is available 99% of the time. Two independent ones are both down only $0.01^2 = 0.01\%$ of the time, so you reach about 99.99%.

## How many servers?

**[Added]** **Little's law:** requests in progress = arrival rate × time per request.

At 2,000 requests per second and 150 ms each, 300 are in progress. If a server handles 50 at once, you need 6. Plan for running at 60 to 70% so that you survive a peak and a lost server: about **10**.

Why not run at 95%? Waiting time explodes near full use. At 50% load a request waits about as long as it is served. At 90%, about nine times as long.

## Autoscaling

Add servers when load rises, and remove them when it falls.

**Scale on what?** **[Added]**

| Signal | Good for |
| --- | --- |
| CPU | Computing work |
| Requests per server | Web APIs |
| **Queue length or age** | Background workers |
| A schedule | Known peaks: 9 a.m., exam results, a match |

**Why it is often too slow** **[Added]**: measuring takes a minute, starting a machine takes one or two more, and warming up takes longer still. A sudden spike is over by then, or the site is. So:

- Keep spare capacity, and scale up **early**.
- Scale **up fast and down slowly**, to avoid flapping.
- Make start-up quick: small images, little work at boot.
- Set a **maximum**. Otherwise a bug or an attack becomes a huge bill.

**It moves the bottleneck.** 10 servers with 20 database connections each need 200. Scale to 100 servers and they ask for 2,000, and the database falls over. Use a **connection pooler** such as PgBouncer, plus a cache. Autoscaling the web tier never fixes a slow database.

## Shutting down politely

**[Added]** When a server is removed:

1. Stop sending it new requests (the health check fails, or it is taken out of the load balancer).
2. Let the running requests finish, for up to about 30 seconds (**connection draining**).
3. Close connections and stop.

Without this, every deployment causes a handful of errors. WebSocket servers need extra care, as their connections last for hours ([Real-Time Architecture](../apis-and-communication/real-time-architecture.md)).

## Key facts

- A stateless server keeps no client data between requests, so any server can handle any request.
- Move sessions, files and jobs to shared stores to make the web tier stateless.
- Sticky sessions tie users to one server and make failures and scaling harder.
- Horizontal scaling gives redundancy. Vertical scaling has a hard limit and a single point of failure.
- Autoscaling lags behind demand, so keep headroom and scale up early.
- More web servers mean more database connections, so use a connection pooler.
- Connection draining lets running requests finish before a server stops.

## Commonly confused

- **Stateless service vs stateless system:** The service holds no state, but the system still does, in databases and caches.
- **Scaling vs autoscaling:** Scaling is the ability to add capacity. Autoscaling does it without a person.
- **Elasticity vs scalability:** Scalability means coping with growth. Elasticity means growing **and shrinking** with demand.
- **Sticky session vs shared session:** Sticky sends the user to the server with their data. Shared puts the data where every server can read it.

## Prerequisites

- [Scaling from Zero to Millions of Users](../system-design-foundations/scaling-zero-to-millions.md)
- [Proxies and Load Balancers](../networking-and-traffic/proxies-and-load-balancers.md)
- [Authentication and Sessions](../authentication-and-security/authentication-and-sessions.md)
