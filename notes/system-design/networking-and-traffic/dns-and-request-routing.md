---
title: DNS and Request Routing
subject: system-design
topic: networking-and-traffic
source: "System Design Interview (Alex Xu); Designing Data-Intensive Applications (Kleppmann)"
source_pages: ["SDI 9", "SDI 18", "SDI 29", "SDI 30", "DDIA 227", "DDIA 228", "DDIA 229"]
printed_pages: ["205", "206", "207"]
status: in_review
---

# DNS and Request Routing

> **Interview focus:** What happens before the first request reaches your servers, and how a user in Mumbai ends up in the Mumbai region. TTL and failover speed are the usual follow-ups.

DNS is the phone book of the internet. In system design it is also your **first load balancer**: whoever answers "what is the IP?" decides where the user goes. How a name is looked up is covered in [Domain Name System (DNS)](../../cn/application-layer/dns.md). Here we look at how to use it.

## Routing users with DNS

The DNS server can give different users different answers.

| Policy | Answer depends on | Use it for |
| --- | --- | --- |
| **Round robin** | The next IP in the list | Very rough load spreading |
| **Weighted** **[Added]** | Percentages you set | Sending 5% of users to a new version |
| **GeoDNS** | The user's location | Nearest data center, data residency laws |
| **Latency-based** **[Added]** | Measured network delay | Fastest region, which may not be the nearest |
| **Failover** | Health checks | Moving everyone out of a dead region |

With two regions in normal operation, GeoDNS might split users between US-East and US-West. If US-West fails, DNS starts returning only US-East addresses, and US-East must have room for **100%** of the traffic.

**[Added]** GeoDNS usually sees the address of the user's **resolver**, not of the user. Someone in Delhi using a distant public resolver may be sent to the wrong region. The EDNS Client Subnet extension passes along part of the user's address to fix this.

## The TTL trade-off

Resolvers cache an answer for its **TTL** (time to live).

| | Short TTL (30 to 60 s) | Long TTL (hours) |
| --- | --- | --- |
| Failover | Fast | Slow, users keep hitting the dead IP |
| DNS load and lookup delay | Higher | Lower |
| Good for | Load balancer names, active failover | Rarely changing records |

**[Added]** Some clients and resolvers ignore the TTL and keep old answers longer. So DNS failover is measured in **minutes**, not seconds. Before a planned move, lower the TTL a day ahead.

## Anycast

**[Added]** With **anycast**, many locations announce the **same IP address**. Internet routing (BGP) takes each user to a near location, so nobody has to answer "which IP?" differently.

| | GeoDNS | Anycast |
| --- | --- | --- |
| IP addresses | Different per region | One, shared by all |
| Who decides | The DNS server | Internet routing |
| Failover | Waits for DNS caches to expire | Routes change, often within seconds |
| Weak point | Cached answers | A route change can break long TCP connections |
| Typical users | Regional application endpoints | CDNs, public DNS resolvers, DDoS protection |

Large systems often use both: anycast to reach the edge, then internal routing to the right region.

## Routing inside the system

Inside a data center, servers come and go all the time. "Which IP and port serves this?" is then called **service discovery**. DNS is too slow-moving for data that changes every few seconds, so systems keep a registry (for example in ZooKeeper or etcd) that notifies clients of changes.

For a partitioned database there are three ways to reach the right node:

| Approach | How | Trade-off |
| --- | --- | --- |
| Ask any node | The node forwards the request if it is not the owner | Simple client, extra hop |
| Routing tier | A partition-aware proxy forwards the request | One more tier to run |
| Smart client | The client knows the partition map | Fastest, but every client must stay up to date |

The addresses of the nodes or proxies themselves change slowly, so plain DNS is fine for finding those. See [Sharding and Partitioning](../distributed-data/sharding-and-partitioning.md).

## What goes wrong

- **The DNS provider goes down:** your servers are healthy and nobody can find them. Critical services use two providers.
- **Everyone fails over at once:** the surviving region is overloaded. Keep spare capacity or shed load.
- **DNS round robin as the only balancer:** it does not know that a server is dead or overloaded. Put a real [load balancer](./proxies-and-load-balancers.md) behind each IP.

## Key facts

- DNS can route users by weight, location, latency or health.
- DNS failover is limited by TTL caching, so it takes minutes in practice.
- A short TTL gives faster failover at the cost of more lookups.
- Anycast announces one IP from many places and lets internet routing pick a near one.
- Service discovery answers "which IP and port right now?" for fast-changing internal services.
- After a region fails, the remaining regions must be able to take its traffic.

## Commonly confused

- **GeoDNS vs anycast:** GeoDNS returns different IPs by location. Anycast uses one IP that is announced from many locations.
- **DNS load balancing vs a load balancer:** DNS picks an IP once and the answer is cached. A load balancer decides for every connection or request and knows server health.
- **Nearest vs fastest region:** Geography is a guess. Latency-based routing uses measurements.

## Prerequisites

- [Scaling from Zero to Millions of Users](../system-design-foundations/scaling-zero-to-millions.md)
- [Domain Name System (DNS)](../../cn/application-layer/dns.md)
