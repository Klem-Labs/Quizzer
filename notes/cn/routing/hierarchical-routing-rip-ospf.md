---
title: Hierarchical Routing, RIP and OSPF
subject: cn
topic: routing
source: CN notes.pdf
source_pages: [25, 26]
printed_pages: ["8.26", "8.27"]
status: in_review
---

# Hierarchical Routing, RIP and OSPF

## Hierarchical routing

As a network grows, routing tables take more memory and routing updates take more bandwidth. **Hierarchical routing** divides the network into regions. A router knows the details of its own region only. It sends traffic for other regions to a border router.

This makes tables much smaller, but some routes may be longer than the best possible.

> **[Added]** **Example:** With 720 routers and no hierarchy, each router needs 720 entries. With 24 regions of 30 routers, each needs 30 entries for its own region and 23 for the other regions, 53 in total.

## RIP

The **Routing Information Protocol (RIP)** is a dynamic distance vector protocol.

- Its metric is the **hop count**.
- The longest usable route is **15 hops**. A distance of 16 means unreachable, which limits routing loops.
- Routers send updates every **30 seconds**. A route is timed out after **180 seconds** without news.
- It uses split horizon, route poisoning and hold-down to prevent loops.
- It is a **classful** protocol.
- It runs over UDP port 520.

> **[Added]** Only RIP version 1 is classful. RIP version 2 carries subnet masks and supports CIDR.

## OSPF

**Open Shortest Path First (OSPF)** is a link state protocol. Every interface has a **cost**, and OSPF chooses the path with the lowest total. It works within one **autonomous system**.

> **[Added]** An autonomous system is a group of networks under one administration. Protocols used inside it, such as RIP and OSPF, are interior gateway protocols. BGP is used between autonomous systems. OSPF runs directly over IP, with protocol number 89.

### Areas

OSPF groups routers into **areas**. Routers exchange full information inside an area and only summaries outside it. There is always at least one area. If there is more than one, one of them must be the **backbone, area 0**, and the others connect to it.

| Router | Role |
| --- | --- |
| **Backbone router** | Has at least one interface in area 0 |
| **Area border router (ABR)** | Has interfaces in several areas and joins them to the backbone |
| **Autonomous system boundary router (ASBR)** | Connects the OSPF autonomous system to another one |

### Designated router

The **designated router (DR)** collects link state advertisements from the others and passes them on. This saves every router from exchanging them with every other. A **backup designated router (BDR)** takes over if the DR fails.

> **[Corrected]** The source describes one DR for a whole area. A DR and BDR are elected on each shared network, such as an Ethernet segment.

## RIP and OSPF compared

| | RIP | OSPF |
| --- | --- | --- |
| Type | Distance vector | Link state |
| Metric | Hop count | Cost |
| Size limit | 15 hops | No hop limit |
| Structure | Flat | Areas |
| Carried by | UDP port 520 | IP directly |

## Key facts

- RIP counts hops, and 16 means unreachable.
- RIP sends an update every 30 seconds and times a route out after 180 seconds.
- OSPF uses cost and Dijkstra's algorithm, and its backbone is area 0.
- An ABR joins areas. An ASBR joins autonomous systems.

## Commonly confused

- **ABR and ASBR:** Both are border routers, but an ABR stays inside the autonomous system.
- **Fewest hops and lowest cost:** RIP may choose a slow two-hop path over a fast three-hop path. OSPF compares costs instead.

## Prerequisites

- [Distance Vector Routing](./distance-vector-routing.md)
- [Link State Routing](./link-state-routing.md)
