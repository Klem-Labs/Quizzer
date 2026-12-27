---
title: TCP Error Control and Timers
subject: cn
topic: transport-layer
source: CN notes.pdf
source_pages: [40]
printed_pages: ["8.41"]
status: in_review
---

# TCP Error Control and Timers

TCP must handle segments that are damaged, lost, duplicated or out of order. It uses three tools.

## Checksum

Every segment has a mandatory 16-bit checksum. A damaged segment is discarded and is not acknowledged.

## Acknowledgement

- TCP has no negative acknowledgement.
- Segments that carry no data and use no sequence number, such as plain ACKs, are not acknowledged.
- Only segments received correctly are acknowledged.

## Timeout and retransmission

If an acknowledgement does not arrive in time, the segment is sent again.

> **[Added]** TCP also resends a segment as soon as three duplicate ACKs arrive, without waiting for the timer. This is **fast retransmit**.

## Timers

| Timer | Purpose | Value |
| --- | --- | --- |
| **Retransmission** | Resends lost segments | Twice the round-trip time (RTT) |
| **Persistence** | Handles a window size of 0 | Probes until the window opens, up to 60 s apart |
| **Keep-alive** | Checks connections that have been idle for a long time | 2 hours, then 10 probes 75 s apart |
| **TIME-WAIT** | Lets old segments die out after closing | Twice the maximum segment lifetime (2 MSL) |

> **[Corrected]** The source gives the interval between keep-alive probes as 75 milliseconds. It is 75 seconds.

### Why the persistence timer is needed

When a receiver announces a window of 0, the sender stops. The receiver later sends an ACK with a new window size. If that ACK is lost, both sides would wait forever, because ACKs are not acknowledged. The persistence timer breaks the deadlock by making the sender probe the receiver.

### Setting the retransmission timer

A timer that is too short causes needless retransmissions. One that is too long delays recovery.

> **[Added]** Modern TCP does not simply use twice the RTT. It keeps a smoothed average and a measure of variation:
>
> $$\text{SRTT} = (1-\alpha)\,\text{SRTT} + \alpha \cdot \text{RTT sample}, \qquad \text{RTO} = \text{SRTT} + 4 \cdot \text{RTTVAR}$$
>
> with $\alpha = 1/8$. **Karn's algorithm** ignores RTT samples from segments that were retransmitted, because it is unclear which copy was acknowledged.

**[Added]** The variation estimate updates with $\beta = 1/4$ (using the previous `SRTT` before updating it, per RFC 6298):

$$\text{RTTVAR} = (1-\beta)\,\text{RTTVAR} + \beta \cdot |\text{SRTT} - \text{RTT sample}|$$

**Worked RTO example:** Start with $\text{SRTT} = 100$ ms and $\text{RTTVAR} = 20$ ms:

| New sample | $|\text{SRTT} - \text{sample}|$ | Updated `RTTVAR` | Updated `SRTT` | New `RTO` (`SRTT + 4 × RTTVAR`) |
| --- | --- | --- | --- | --- |
| `140` ms | `40` ms | $0.75(20) + 0.25(40) = 25$ ms | $0.875(100) + 0.125(140) = 105$ ms | $105 + 4(25) = \mathbf{205}$ **ms** |
| `110` ms | `5` ms | $0.75(25) + 0.25(5) = 20$ ms | $0.875(105) + 0.125(110) = 105.625$ ms | $105.625 + 4(20) = \mathbf{185.625}$ **ms** |

## Key facts

- TCP uses the checksum, acknowledgements and timeouts for error control.
- The persistence timer prevents a deadlock after a zero window.
- TIME-WAIT lasts 2 MSL.
- TCP does not acknowledge plain ACKs.

## Commonly confused

- **Persistence and keep-alive timers:** Persistence deals with a zero window on an active connection. Keep-alive deals with an idle connection.
- **Lost segment and lost ACK:** The sender cannot tell them apart at first. In both cases its timer may expire.

## Prerequisites

- [TCP Connection Management](./tcp-connection-management.md)
- [TCP Flow and Congestion Control](./tcp-flow-and-congestion-control.md)
