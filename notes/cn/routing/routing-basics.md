---
title: Routing Basics and Flooding
subject: cn
topic: routing
source: CN notes.pdf
source_pages: [23]
printed_pages: ["8.24"]
status: in_review
---

# Routing Basics and Flooding

The main job of the network layer is to route packets from source to destination. A **routing algorithm** decides which output line each incoming packet should take.

## Static and adaptive routing

- **Non-adaptive (static) algorithms** do not use measurements of the current traffic or topology. Routes are worked out in advance and loaded into the routers when the network starts.
- **Adaptive (dynamic) algorithms** change their decisions when the topology or traffic changes. Distance vector and link state routing are adaptive.

## Flooding

In **flooding**, a router sends each incoming packet out on **every line except the one it arrived on**. It is a static algorithm.

Flooding creates many duplicates, so they must be limited:

- **Hop count:** A counter in the header is reduced at each hop. The packet is discarded when it reaches 0.
- **Remembering packets:** A router keeps track of the packets it has already flooded and does not send them again.

**Selective flooding** sends packets only on the lines that go in roughly the right direction.

> **[Added]** Flooding tries every path at once, so one copy always arrives by the shortest path. This makes it robust. Link state routing uses it to distribute its packets.

## Store and forward

Each node stores a whole packet in its buffer, decides on the outgoing interface and then forwards it. Small packets reduce the delay at each node but carry more header overhead, so the packet size is a compromise.

> **[Added]** Sending one packet of $L$ bits over $k$ links of $R$ bps each takes $kL/R$ seconds, ignoring propagation and queueing. Sending $P$ packets one after another takes $(k + P - 1)L/R$.

## Multipath routing

**Multipath routing** spreads traffic over several paths from source to destination. It makes better use of the network than a single path, which can suffer from low throughput and high delay. Its parts are:

1. An algorithm that calculates the paths
2. An algorithm that forwards packets along them
3. An end-host protocol that uses the paths well

## Key facts

- Static routing ignores current conditions. Adaptive routing responds to them.
- Flooding sends a packet on every line except the one it arrived on.
- A hop counter or a record of packets already seen keeps flooding under control.

## Commonly confused

- **Routing and forwarding:** Routing builds the routing table. Forwarding uses the table to move each packet.
- **Flooding and broadcasting:** Flooding is a way of moving a packet through routers. Broadcasting means that a packet is addressed to everyone.

## Prerequisites

- [Networking Devices](../network-fundamentals/networking-devices.md)
