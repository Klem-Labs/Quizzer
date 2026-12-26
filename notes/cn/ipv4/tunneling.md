---
title: Tunneling
subject: cn
topic: ipv4
source: CN notes.pdf
source_pages: [60]
printed_pages: ["8.61"]
status: in_review
---

# Tunneling

**Tunneling** is used when two hosts use the same kind of network but the region between them uses a different one. For example, two IPv6 hosts may have to communicate across an IPv4 region.

## IPv6 over IPv4

At the edge of the IPv4 region, the whole IPv6 packet is **encapsulated** as the data of an IPv4 packet. The IPv4 network forwards it as usual. At the far edge, the IPv4 header is removed and the original IPv6 packet continues.

![IPv6 packet from A crosses an IPv4 region to B. Inside the region the IPv6 header and message are carried behind an IPv4 header](./assets/tunneling.svg)

> **[Added]** The IPv4 protocol field has the value 41 when the data is an IPv6 packet.

Tunneling does not **translate** an IPv6 address into an IPv4 address. The IPv6 packet inside is not changed by the encapsulation.

## Types of tunneling

By end points, as used in virtual private networks:

- **End to end:** Between a user's machine and a private network over the Internet. Remote access VPNs use it.
- **Node to node:** Between devices at the edges of private networks. Site-to-site VPNs use it.

By layer:

- **Layer 2 tunneling** encapsulates frames. It is mostly used between a client and a VPN server.
- **Layer 3 tunneling** adds a new IP header to each packet. It is mostly used to join private networks.

## Key facts

- Tunneling puts a whole packet of one protocol inside a packet of another.
- An IPv6 packet crosses an IPv4 region as the data of an IPv4 packet.
- Layer 2 tunnels carry frames, and layer 3 tunnels carry packets.

## Commonly confused

- **Tunneling and header translation:** Tunneling keeps the original header and adds another. Translation replaces the header.
- **Tunneling and NAT:** NAT rewrites addresses. Tunneling hides the whole packet inside another.

## Prerequisites

- [IPv4 Datagram Header](./ipv4-header.md)
