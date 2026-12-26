---
title: Internet Control Message Protocol (ICMP)
subject: cn
topic: ipv4
source: CN notes.pdf
source_pages: [42]
printed_pages: ["8.43"]
status: in_review
---

# Internet Control Message Protocol (ICMP)

IP has no way of reporting problems. Hosts and routers use **ICMP** to report errors and to ask simple questions about the network.

An ICMP message is carried **inside an IP datagram**, whose protocol field is 1.

> **[Corrected]** The source says that ICMP uses TCP and UDP and that ping uses port 7. ICMP runs directly over IP and has no port numbers. The `ping` command sends ICMP echo requests. Port 7 belongs to a separate, older echo service.

## Error-reporting messages

| Message | Sent when |
| --- | --- |
| **Destination unreachable** | The datagram cannot be delivered, for example because the host is absent or does not respond |
| **Source quench** | A datagram was discarded because of congestion |
| **Time exceeded** | The TTL reached 0 |
| **Parameter problem** | A field in the header is not valid |
| **Redirect** | A better route exists. The datagram is not discarded |

> **[Added]** Source quench is obsolete (RFC 6633). Time exceeded is also sent when the destination runs out of time to reassemble fragments.

ICMP reports errors to the source. It does not correct them.

## Query messages

| Request and reply | Use |
| --- | --- |
| **Echo** | Checks whether a host or router can be reached. `ping` uses it |
| **Timestamp** | Measures the round-trip time |
| **Address mask** | Asks a router for the network mask |
| **Router solicitation and advertisement** | A host asks for routers, and routers announce themselves |

> **[Added]** `traceroute` finds the routers on a path by sending packets with a TTL of 1, 2, 3 and so on. Each router that brings the TTL to 0 returns a time exceeded message, which reveals its address.

## Key facts

- ICMP messages are carried in IP datagrams with protocol number 1.
- `ping` uses echo request and echo reply.
- A TTL of 0 causes a time exceeded message.
- ICMP reports errors but does not correct them.

## Commonly confused

- **ICMP and transport protocols:** ICMP is carried by IP, as TCP and UDP are, but it is a network layer protocol and has no ports.
- **Redirect and the other errors:** With a redirect, the datagram is still forwarded.

## Prerequisites

- [IPv4 Datagram Header](./ipv4-header.md)
