---
title: IPv4 Datagram Header
subject: cn
topic: ipv4
source: CN notes.pdf
source_pages: [56, 57, 58, 59, 60]
printed_pages: ["8.57", "8.58", "8.59", "8.60", "8.61"]
status: in_review
---

# IPv4 Datagram Header

The **Internet Protocol (IP)** carries datagrams from source to destination across one or more networks. IPv4 is:

- **Connectionless:** Each datagram is handled on its own and may take a different route, so datagrams can arrive out of order.
- **Best effort (unreliable):** Datagrams may be lost, damaged or duplicated. IP has no flow control and no error control, apart from a checksum on its own header. If reliability matters, a protocol such as TCP must provide it.

A datagram has a **header** of 20 to 60 bytes and a data part. The total can be up to 65,535 bytes, but it is usually kept within 1500 bytes to fit in one Ethernet frame.

## Header format

![IPv4 header drawn in rows of 32 bits: version, HLEN, service and total length; identification, flags and fragmentation offset; time to live, protocol and header checksum; source address; destination address; options](./assets/ipv4-header.svg)

| Field | Bits | Purpose |
| --- | --- | --- |
| Version | 4 | 4 for IPv4 |
| HLEN | 4 | Header length in **4-byte words**, from 5 to 15 |
| Service | 8 | Priority and type of service |
| Total length | 16 | Header plus data, in bytes |
| Identification | 16 | Marks the fragments of one datagram |
| Flags | 3 | Reserved, do not fragment (D), more fragments (M) |
| Fragmentation offset | 13 | Position of the fragment, in 8-byte units |
| Time to live (TTL) | 8 | Maximum number of hops left |
| Protocol | 8 | Upper-layer protocol: 1 ICMP, 6 TCP, 17 UDP |
| Header checksum | 16 | Detects errors in the header only |
| Source address | 32 | Sender |
| Destination address | 32 | Receiver |
| Options | 0 to 320 | Up to 40 bytes, for testing and debugging |

### Header length and total length

$$\text{Header bytes} = \text{HLEN} \times 4 \qquad \text{Data bytes} = \text{Total length} - \text{HLEN} \times 4$$

**Examples:**

1. The first 8 bits of a packet are `01000100`. The version is 4, but HLEN is 4, which means a 16-byte header. The minimum is 20 bytes, so the packet is discarded.
2. HLEN is `1100` = 12. The header is $12 \times 4 = 48$ bytes, so the options take $48 - 20 = 28$ bytes.
3. HLEN is 5 and the total length is `0x0038` = 56. The data is $56 - 20 = 36$ bytes.

The total length field also lets a receiver separate real data from the padding that Ethernet adds to a datagram shorter than 46 bytes.

### Service

The field was first defined as **service type**: 3 precedence bits, 4 type-of-service (TOS) bits and an unused bit. At most one TOS bit may be set.

| TOS bits | Meaning | Suits |
| --- | --- | --- |
| 0000 | Default | |
| 0001 | Minimize cost | Background activity |
| 0010 | Maximize reliability | Management traffic |
| 0100 | Maximize throughput | Bulk data |
| 1000 | Minimize delay | Interactive use |

It is now called **differentiated services**. The first 6 bits hold a code point.

> **[Added]** The last two bits, unused in the source, now carry explicit congestion notification (ECN).

### Time to live

Each router reduces the TTL by 1. If it reaches 0, the router discards the datagram. This stops a datagram from circling forever in a routing loop.

### Header checksum

> **[Added]** The header is split into 16-bit words, which are added with one's complement arithmetic. The complement of the sum is the checksum. The receiver adds all the words, including the checksum, and a result of all 1s means no error was detected. The checksum must be **recomputed at every router**, because the TTL changes.

## Key facts

- The header is 20 to 60 bytes long, so options take at most 40 bytes.
- HLEN counts 4-byte words. Total length counts bytes. The fragmentation offset counts 8-byte units.
- Protocol numbers: ICMP 1, TCP 6, UDP 17.
- The header checksum does not protect the data.

## Commonly confused

- **HLEN and total length:** HLEN covers the header only, in 4-byte words. Total length covers header and data, in bytes.
- **TTL:** Despite its name, it counts hops, not seconds.

## Prerequisites

- [IPv4 Addresses and Classes](../ip-addressing/classful-addressing.md)
