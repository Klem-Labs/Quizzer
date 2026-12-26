---
title: IPv4 Fragmentation
subject: cn
topic: ipv4
source: CN notes.pdf
source_pages: [58, 59]
printed_pages: ["8.59", "8.60"]
status: in_review
---

# IPv4 Fragmentation

Each network limits the size of the data its frames can carry. This limit is the **maximum transfer unit (MTU)**. A datagram larger than the MTU of the next network must be divided. This is called **fragmentation**.

| Network | MTU (bytes) |
| --- | --- |
| Hyperchannel | 65,535 |
| Token ring (16 Mbps) | 17,914 |
| Token ring (4 Mbps) | 4,464 |
| FDDI | 4,352 |
| Ethernet | 1,500 |
| X.25 | 576 |
| PPP | 296 |

## How it works

- Each fragment is a datagram with **its own header**. Most fields are copied from the original.
- The host or router that fragments changes the **flags**, the **fragmentation offset** and the **total length**. It also recomputes the checksum.
- A fragment may be fragmented again if it meets a smaller MTU.
- Fragments may take different routes. They are reassembled **only at the destination**.

> **[Added]** Routers do not reassemble because the fragments may not all pass through the same router.

## Fields

**Identification (16 bits):** All fragments of a datagram carry the same value, so the destination can group them.

**Flags (3 bits):**

- The first bit is reserved.
- **D (do not fragment):** If it is 1, the datagram must not be fragmented. If it is too big for the next network, the router discards it and sends an ICMP error message to the source.
- **M (more fragments):** If it is 1, more fragments follow. If it is 0, this is the last or only fragment.

**Fragmentation offset (13 bits):** The position of the fragment's data in the original data, in units of **8 bytes**.

> **[Added]** Because of this unit, every fragment except the last must carry a multiple of 8 bytes of data.

## Example

A datagram with 4000 bytes of data, numbered 0 to 3999, is sent as three fragments.

| Fragment | Bytes | Offset | M |
| --- | --- | --- | --- |
| 1 | 0 to 1399 | $0/8 = 0$ | 1 |
| 2 | 1400 to 2799 | $1400/8 = 175$ | 1 |
| 3 | 2800 to 3999 | $2800/8 = 350$ | 0 |

### Working from the MTU

> **[Added]** A 4000-byte datagram (20-byte header, 3980 bytes of data) must cross a link with an MTU of 1500 bytes. Each fragment can carry $1500 - 20 = 1480$ bytes, which is a multiple of 8.
>
> | Fragment | Data bytes | Total length | Offset | M |
> | --- | --- | --- | --- | --- |
> | 1 | 1480 | 1500 | 0 | 1 |
> | 2 | 1480 | 1500 | 185 | 1 |
> | 3 | 1020 | 1040 | 370 | 0 |

## Reassembly

The destination puts the fragments in order of offset. The first has offset 0. Each later offset equals the total data length of the fragments before it, divided by 8. The last has M = 0. A nonzero offset with M = 0 therefore marks the last fragment.

> **[Added]** If any fragment is lost, the whole datagram is discarded when a timer expires.

## Key facts

- Fragmentation can happen at the source or at any router. Reassembly happens only at the destination.
- The offset is in units of 8 bytes.
- Offset 0 with M = 0 means that the datagram was not fragmented.
- D = 1 forbids fragmentation.

## Commonly confused

- **MTU and data per fragment:** The MTU includes the IP header. The data in a fragment is at most MTU − 20 bytes, rounded down to a multiple of 8.
- **Middle and last fragments:** Both have a nonzero offset. Only the last has M = 0.

## Prerequisites

- [IPv4 Datagram Header](./ipv4-header.md)
