---
title: Networking Devices
subject: cn
topic: network-fundamentals
source: CN notes.pdf
source_pages: [45, 46]
printed_pages: ["8.46", "8.47"]
status: in_review
---

# Networking Devices

Networking devices are grouped by the highest OSI layer they work at.

| Device | Layer | Decides using |
| --- | --- | --- |
| Repeater | Physical (1) | Nothing. It regenerates the signal |
| Hub | Physical (1) | Nothing. It repeats to all other ports |
| Bridge | Data link (2) | MAC address |
| Switch | Data link (2) | MAC address |
| Router | Network (3) | Logical (IP) address |
| Gateway | Any, up to application (7) | Depends on the protocols it joins |

## Repeater

Receives a weak or distorted digital signal and **regenerates** it, removing noise. An amplifier used with analog signals is different: it strengthens the noise along with the signal.

## Hub

A central point where data arriving from one direction is sent out in all the others.

> **[Corrected]** The source says that a hub usually includes a switch. A plain hub is a multiport repeater. It does not read addresses.

## Bridge

Connects two LANs that use the same protocol. It examines each frame, keeps local traffic within its own LAN and forwards only the frames meant for the other side. A bridge **learns** which addresses are on which side and records them in a table. Until it has learned an address, it sends the frame everywhere.

## Switch

Reads the destination MAC address of each frame and sends it out only on the port that leads to that device. The time a switch takes to decide is called its **latency**. Some switches can also route at layer 3.

> **[Added]** A switch is in effect a multiport bridge.

## Router

Works at the network layer and forwards packets between networks using a **routing table**. Routers exchange information with neighbouring routers to build that table. They connect LANs over WAN links and join the subnets of a large network.

A **brouter** combines a bridge and a router. It bridges frames within the interconnected LANs and routes the rest.

## Gateway

A point that acts as the entrance to another network. In an enterprise, the gateway computer often also acts as a proxy server and a firewall.

> **[Added]** In the strict sense, a gateway joins networks that use different protocols and translates between them. In everyday use, "default gateway" just means the router a host sends its outside traffic to.

## Collision and broadcast domains

> **[Added]** A **collision domain** is a part of the network where two transmissions can collide. A **broadcast domain** is the part that a broadcast frame reaches.
>
> | Device | Separates collision domains | Separates broadcast domains |
> | --- | --- | --- |
> | Hub or repeater | No | No |
> | Bridge or switch | Yes, one per port | No |
> | Router | Yes | Yes |
>
> **Worked topology example:** A router (`R1`) connects a switch (`S1`) on `eth0` and a hub (`H1`) on `eth1`:
>
> ```text
>   PC1   PC2   PC3                PC4   PC5   PC6
>    |     |     |                  |     |     |
>   [ Switch  S1 ]                  [   Hub  H1  ]
>         | eth0                          | eth1
>         +----------[ Router R1 ]--------+
> ```
>
> | Segment | Device boundary | Collision domains | Broadcast domains |
> | --- | --- | --- | --- |
> | `eth0` side | `S1` creates one collision domain per port (`R1–S1`, `S1–PC1`, `S1–PC2`, `S1–PC3`) | 4 | 1 |
> | `eth1` side | `H1` shares a single collision domain across `R1`, `PC4`, `PC5`, and `PC6` | 1 | 1 |
> | **Total** | `R1` splits both collision and broadcast domains across `eth0` and `eth1` | **5** | **2** |

## Key facts

- Hubs and repeaters work at layer 1, bridges and switches at layer 2, routers at layer 3.
- Bridges learn addresses by watching traffic.
- A hop is the trip from one switching point to the next.

## Commonly confused

- **Hub and switch:** A hub sends every frame to all ports. A switch sends it to the right port only.
- **Switch and router:** A switch uses MAC addresses within a network. A router uses IP addresses between networks.

## Prerequisites

- [OSI Reference Model](./osi-model.md)
