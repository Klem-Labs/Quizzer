---
title: Ethernet
subject: cn
topic: medium-access-control
source: CN notes.pdf
source_pages: [7, 8, 9]
printed_pages: ["8.8", "8.9", "8.10"]
status: in_review
---

# Ethernet

**Ethernet** is the most common LAN technology. Its standard is **IEEE 802.3**, and its classic access method is **CSMA/CD**.

## IEEE 802 standards

IEEE Project 802 sets standards for connecting LANs. It covers the physical and data link layers.

| Standard | Subject |
| --- | --- |
| 802.1 | Higher layer LAN protocols |
| 802.2 | Logical link control |
| 802.3 | Ethernet |
| 802.4 | Token bus |
| 802.5 | Token ring |
| 802.11 | Wireless LAN |
| 802.15 | Wireless personal area network |
| 802.16 | Broadband wireless access |

## Speeds and media

| Name | Speed |
| --- | --- |
| Ethernet | 10 Mbps |
| Fast Ethernet | 100 Mbps |
| Gigabit Ethernet | 1 Gbps |
| 10 Gigabit Ethernet | 10 Gbps |

Names such as **10Base5** give the speed in Mbps, the type of signalling and the medium. 10Base5 uses thick coaxial cable, 10Base2 thin coaxial cable, 10Base-T twisted pair and 10Base-F fibre. "Base" means **baseband**: a digital signal uses the whole medium. Classic Ethernet sends it with Manchester encoding.

## Types of address

- **Unicast:** For one station. On a shared medium, all stations receive the signal, but only the addressed one accepts it.
- **Multicast:** For a group of stations.
- **Broadcast:** For every station on the LAN.

A station accepts frames sent to its own address, to a group it belongs to, and to the broadcast address.

> **[Added]** The broadcast MAC address is all 1s, `FF:FF:FF:FF:FF:FF`.

## Frame format

![IEEE 802.3 frame: preamble 7 bytes, SFD 1 byte, destination address 6 bytes, source address 6 bytes, length or type 2 bytes, data and padding 46 to 1500 bytes, CRC 4 bytes](./assets/ethernet-frame.svg)

| Field | Size | Purpose |
| --- | --- | --- |
| Preamble | 7 bytes | Alternating 0s and 1s that let the receiver synchronize |
| Start frame delimiter (SFD) | 1 byte | `10101011`. The final 11 says that the destination address comes next |
| Destination address | 6 bytes | Physical address of the receiver |
| Source address | 6 bytes | Physical address of the sender |
| Length or type | 2 bytes | The original Ethernet used it for the upper-layer protocol. IEEE 802.3 used it for the length of the data |
| Data and padding | 46 to 1500 bytes | Data from the upper layer |
| CRC | 4 bytes | Error detection |

## Frame length

The addresses, length and CRC add 18 bytes. The preamble and SFD are not counted.

- **Minimum frame:** 64 bytes (512 bits), so at least $64 - 18 = 46$ bytes of data. Shorter data is padded. The minimum makes collision detection possible.
- **Maximum frame:** 1518 bytes, so at most 1500 bytes of data. The maximum was set because buffer memory was expensive and to stop one station from holding the medium for too long.

> **[Corrected]** The source gives the minimum as "512 bytes or 64 bytes". It is 512 **bits**, which is 64 bytes.

## Key facts

- An Ethernet frame is 64 to 1518 bytes long, with 46 to 1500 bytes of data.
- Header and trailer together take 18 bytes.
- MAC addresses are 6 bytes (48 bits) long.
- The minimum size supports collision detection.

## Commonly confused

- **SFD and preamble:** The preamble synchronizes the receiver. The SFD marks the last chance to do so before the addresses begin.
- **Frame limits and data limits:** 64 and 1518 bytes are frame sizes. 46 and 1500 bytes are data sizes.

## Prerequisites

- [CSMA and CSMA/CD](./csma-cd.md)
- [Line Encoding](../physical-layer/line-encoding.md)
