---
title: User Datagram Protocol (UDP)
subject: cn
topic: transport-layer
source: CN notes.pdf
source_pages: [35, 36]
printed_pages: ["8.36", "8.37"]
status: in_review
---

# User Datagram Protocol (UDP)

**UDP** is a simple, **connectionless** and **unreliable** transport protocol.

- There is no connection set-up or termination.
- Each **user datagram** is independent, even between the same two processes. Datagrams may take different paths and may be lost, delayed or delivered out of order.
- There is no acknowledgement, flow control or window.
- The only error control is a checksum. A damaged datagram is discarded silently, and the sender is not told.

## Why use it

UDP has little overhead and no waiting, which suits:

- Real-time applications such as voice over IP and online games, where late data is worse than lost data
- Short request-and-reply exchanges such as DNS
- Multicasting, which UDP supports

| Service | UDP port |
| --- | --- |
| DNS | 53 |
| BOOTP and DHCP | 67 (server), 68 (client) |
| TFTP | 69 |
| SNMP | 161 |
| RIP | 520 |

## Header

The header has a fixed size of **8 bytes**, with four 16-bit fields.

![UDP header: source port and destination port in the first 32 bits, total length and checksum in the second](./assets/udp-header.svg)

- **Source port** and **destination port** identify the two processes.
- **Total length** covers header and data, in bytes. The minimum is 8.
- **Checksum** detects errors in the header and data. It is optional in IPv4.

$$\text{UDP length} = \text{IP total length} - \text{IP header length}$$

## Checksum

The checksum covers three parts:

1. A **pseudo header**, with the source and destination IP addresses, a byte of 0s, the protocol number (17) and the UDP length
2. The UDP header
3. The data

The pseudo header is not transmitted. It lets the receiver detect a datagram that reached the wrong host or protocol.

If the checksum is not used, the field is filled with **0s**.

> **[Corrected]** The source also says in one place that an unused checksum is filled with 1s. The field is all 0s when unused. If a computed checksum happens to be 0, it is sent as all 1s, so the two cases cannot be confused.

## Key facts

- UDP has an 8-byte header.
- UDP is protocol number 17 in the IP header.
- The checksum covers a pseudo header, the UDP header and the data.
- UDP does not recover lost data or guarantee order.

## Commonly confused

- **Unreliable and useless:** Unreliable means only that UDP does not guarantee delivery. An application can add what it needs.
- **UDP length and IP total length:** The UDP length leaves out the IP header.

## Prerequisites

- [Transport Layer, Ports and Sockets](./ports-and-sockets.md)
- [IPv4 Datagram Header](../ipv4/ipv4-header.md)
