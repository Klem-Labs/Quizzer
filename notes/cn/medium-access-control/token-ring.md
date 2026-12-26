---
title: Token Ring
subject: cn
topic: medium-access-control
source: CN notes.pdf
source_pages: [9, 10]
printed_pages: ["8.10", "8.11"]
status: in_review
---

# Token Ring

In **token ring (IEEE 802.5)**, stations form a ring and pass a small frame called the **token** around it. A station that wants to send must capture the token first. Only the holder may transmit, so there are **no collisions**. Each station may send one frame per turn.

Token ring uses **differential Manchester** encoding and runs at up to 16 Mbps.

## Frame types

| Frame | Fields |
| --- | --- |
| Data | SD, AC, FC, destination address, source address, data, CRC, ED, FS |
| Token | SD, AC, ED |
| Abort | SD, ED |

The token and abort frames are shortened data frames. A sender uses an abort frame to stop its own transmission.

### Fields of the data frame

- **Start delimiter (SD), 1 byte:** Announces a frame and helps the receiver synchronize.
- **Access control (AC), 1 byte:** Has the form `PPPTMRRR`: three priority bits, the token bit, the monitor bit and three reservation bits. The token bit is 0 in a token.
- **Frame control (FC), 1 byte:** Shows whether the frame carries control information or data.
- **Addresses:** 6 bytes each.
- **Data:** Up to 4500 bytes. The limit comes from how long a station may hold the token.
- **CRC, 4 bytes:** Error detection.
- **End delimiter (ED), 1 byte:** Marks the end of the data and control information.
- **Frame status (FS), 1 byte:** Holds the A and C bits.

### Frame status

The frame travels around the ring and returns to its sender, which reads the two bits:

| A (address recognised) | C (frame copied) | Meaning |
| --- | --- | --- |
| 0 | 0 | The destination is absent or not working |
| 1 | 0 | The destination is present but did not copy the frame, for example for lack of buffer space |
| 1 | 1 | The destination copied the frame |

## Priority and reservation

A waiting station can reserve the next token by writing its priority into the reservation bits of a passing frame. A station with a higher priority may replace a lower reservation. Among stations of equal priority, the first to reserve wins.

## Monitor station

One station acts as the **monitor**. Every station is able to take over if the monitor fails. The monitor has two main jobs:

- **Lost token:** It times each token pass. If the token does not appear in time, it creates a new one.
- **Orphan frame:** It sets the monitor bit of each passing frame. If a frame arrives with the bit already set, it has gone round twice, so the monitor removes it and issues a new token.

If a station notices that a neighbour seems to be dead, it sends a **beacon** frame with that station's address.

## Key facts

- Only the token holder may transmit, so token ring has no collisions.
- The token has three fields: SD, AC and ED.
- A = 1 and C = 1 means that the frame was received and copied.
- The monitor replaces lost tokens and removes orphan frames.

## Commonly confused

- **Token ring and Ethernet:** Token ring takes turns, so the longest wait is bounded. CSMA/CD contends for the medium and may collide.
- **A = 1, C = 0 and A = 0, C = 0:** In the first, the destination is there but could not copy the frame. In the second, no station recognised the address.

## Prerequisites

- [Channel Allocation and ALOHA](./channel-allocation-and-aloha.md)
- [Line Encoding](../physical-layer/line-encoding.md)
