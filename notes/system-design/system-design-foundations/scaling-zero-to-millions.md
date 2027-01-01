---
title: Scaling from Zero to Millions of Users
subject: system-design
topic: system-design-foundations
source: "System Design Interview (Alex Xu)"
source_pages: [8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 35, 36, 37, 38, 40]
printed_pages: []
status: in_review
---

# Scaling from Zero to Millions of Users

> **Interview focus:** Can you grow a design step by step, and say which bottleneck each new box removes? Interviewers dislike a finished 20-box diagram that appears with no reason behind it.

Think of a small tea stall. One person takes orders, brews and collects money. As the queue grows you split the jobs, hire more hands, keep popular items ready on the counter, and finally open branches. Scaling a website is the same story: **find the current bottleneck, fix it, repeat.**

![A scaled-out web architecture: DNS and CDN at the edge, a load balancer, stateless web servers, a cache, a primary database with replicas, a shared session store, and a queue with workers](./assets/scale-out-map.svg)

## The journey in one table

| Step | What hurts | What you add | What it costs you |
| --- | --- | --- | --- |
| 1 | Nothing yet | One server runs everything | No redundancy at all |
| 2 | App and database fight for the same CPU and RAM | Separate **web tier** and **data tier** | A network hop |
| 3 | The web server is a single point of failure | **Load balancer** and several web servers | Servers must not hold user state |
| 4 | Too many reads, and one database | **Replication**: one primary, many replicas | Replicas can lag |
| 5 | The same queries run again and again | **Cache** | Stale data, invalidation |
| 6 | Static files travel far | **CDN** | Cost, expiry rules |
| 7 | Web servers are hard to add or remove | **Stateless web tier** with a shared session store | One more store to run |
| 8 | Users are worldwide, and a region can fail | **Multiple data centers** | Data synchronisation |
| 9 | Slow jobs block requests | **Message queue** and workers | Results arrive later |
| 10 | The database cannot take more writes or data | **Sharding** | Joins and resharding get hard |

Steps 4 to 10 are not a fixed order. A write-heavy system may need a queue or shards long before a CDN.

## One server to many

A browser asks DNS for the IP address, then sends an HTTP request to that address. On day one, a single machine answers with HTML or JSON (see [Domain Name System (DNS)](../../cn/application-layer/dns.md) and [Hypertext Transfer Protocol (HTTP)](../../cn/application-layer/http.md)).

**Vertical scaling (scale up)** buys a bigger machine. It is simple and often right at low traffic, but it has a hard ceiling and no failover. **Horizontal scaling (scale out)** adds more machines. It gives redundancy, and it needs something in front to spread the traffic: a [load balancer](../networking-and-traffic/proxies-and-load-balancers.md).

With a load balancer, users see one public IP. The web servers sit behind it on private IPs. If one dies, traffic goes to the others.

## The data tier

Most applications read far more than they write. So one **primary** takes all writes, and several **replicas** serve reads (details in [Replication](../distributed-data/replication.md)).

- **A replica dies:** reads move to another replica, or to the primary for a while.
- **The primary dies:** a replica is promoted. This is the tricky case, because the replica may be missing the last few writes.

> **[Added]** The source uses the older names *master* and *slave*. Current usage is primary/replica or leader/follower.

## Cache and CDN

A cache keeps the results of expensive or frequent reads in memory. Use it for data that is **read often and changed rarely**. Never make it the only home of important data, because memory is volatile.

> **[Corrected]** The source calls "check the cache, else query the database and fill the cache" a *read-through* cache. When the **application** does that work, the usual name is **cache-aside**. In read-through, the cache itself loads the data. See [Caching Fundamentals and Strategies](../caching/caching-fundamentals-and-strategies.md).

A [CDN](../networking-and-traffic/cdn.md) does the same for static files, close to the user.

## Stateless web tier

If server 1 remembers your login, every one of your requests must reach server 1. **Sticky sessions** can arrange that, but then adding, removing or losing a server becomes painful.

Instead, move the session to a shared store such as Redis or a database. Any server can now serve any request, and **autoscaling** becomes easy.

## Multiple data centers

GeoDNS sends each user to the nearest data center. If one fails, all traffic goes to the healthy one. Three things get hard: redirecting traffic, keeping data in sync, and deploying the same version everywhere. See [Multi-Datacenter and High Availability](../monitoring-and-resilience/multi-datacenter-and-high-availability.md).

## Message queue

Take photo editing. The web server drops a "crop this photo" job in a [queue](../queues-and-stream-processing/message-queues-and-pubsub.md) and replies at once. Workers pick up jobs at their own pace. Producers and consumers can now fail and scale **independently**: a growing queue means add workers, an empty one means remove some.

## Sharding

When one primary cannot hold the data or take the writes, split the data by a **sharding key**, for example `user_id % 4`. Pick a key that spreads load evenly. Then expect three problems:

- **Resharding:** with `% 4`, changing 4 to 5 moves most keys. [Consistent hashing](../distributed-data/consistent-hashing.md) reduces that.
- **Celebrity (hot key) problem:** several stars on one shard overload it.
- **Joins:** cross-shard joins are hard, so teams often denormalise.

> **[Added]** Do not shard early. A single well-indexed database with replicas and a cache goes a long way: the source notes that Stack Overflow served over 10 million monthly visitors in 2013 with one primary database. Saying "we don't need sharding at this scale" is a strong interview answer.

## Logging, metrics, automation

On a few servers these are nice to have. At scale they are essential: central logs, host and business metrics, and automated build, test and deploy. See [Monitoring and Observability](../monitoring-and-resilience/monitoring-and-observability.md) and [CI/CD and Deployment Strategies](../compute-containers-and-delivery/cicd-and-deployment-strategies.md).

## Key facts

- Scaling is iterative: find the bottleneck, remove it, look for the next one.
- Vertical scaling is simple but has a hard ceiling and no failover.
- A stateless web tier is what makes autoscaling and easy failover possible.
- Replicas scale reads. Sharding scales writes and data size.
- A queue lets producers and consumers scale and fail independently.
- Build redundancy into every tier, because any single instance is a single point of failure.

## Commonly confused

- **Replication vs sharding:** Replication stores the same data on many machines. Sharding stores different data on each machine.
- **Vertical vs horizontal scaling:** Vertical makes one machine bigger. Horizontal adds more machines.
- **Cache vs CDN:** A cache usually holds query results near the servers. A CDN holds files near the users.

## Prerequisites

- [Domain Name System (DNS)](../../cn/application-layer/dns.md)
- [Hypertext Transfer Protocol (HTTP)](../../cn/application-layer/http.md)
