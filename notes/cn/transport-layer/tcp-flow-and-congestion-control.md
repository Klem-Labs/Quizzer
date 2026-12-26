---
title: TCP Flow and Congestion Control
subject: cn
topic: transport-layer
source: CN notes.pdf
source_pages: [39, 40]
printed_pages: ["8.40", "8.41"]
status: in_review
---

# TCP Flow and Congestion Control

## Flow control

TCP uses a **sliding window**, measured in bytes. The receiver sets its size and announces it in the window size field, so that the sender does not overwhelm it. The size changes as the receiver's buffer fills and empties.

TCP's window mixes two protocols:

- Like Go-Back-N, it does not use NAKs, and its ACKs are cumulative.
- Like Selective Repeat, the receiver usually holds segments that arrive out of order.

## Congestion control

The sender also keeps a **congestion window (cwnd)**, its own estimate of what the network can carry.

> **[Added]** The sender may have at most $\min(\text{cwnd}, \text{receiver window})$ unacknowledged bytes.

### Slow start: exponential increase

The congestion window starts at 1 maximum segment size (MSS). Each ACK raises it by 1 MSS, so it **doubles every round trip**: 1, 2, 4, 8 and so on, until it reaches the **slow start threshold (ssthresh)**. Delayed ACKs make the growth a little slower.

> **[Corrected]** The source calls this the receiver window. The window that grows in slow start is the congestion window, which the sender keeps.

### Congestion avoidance: additive increase

At the threshold, growth becomes linear. Each time a whole window is acknowledged, the window grows by 1 MSS.

### Congestion detection: multiplicative decrease

The sender takes the need to retransmit as a sign of congestion. This happens when:

1. a timer expires, or
2. three duplicate ACKs arrive.

The threshold is set to **half of the current window**, and the window goes back to its initial size.

> **[Added]** This describes TCP Tahoe, which treats both signs alike. TCP Reno reacts to three duplicate ACKs with **fast recovery**: it sets the window to the new threshold and continues with additive increase. On a timeout, Reno also returns to slow start.

### Example

Slow start begins at 2 MSS, and the threshold is 8 MSS. A timeout occurs at the fifth transmission. Find the congestion window for the tenth transmission.

| Transmission | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Window (MSS) | 2 | 4 | 8 | 9 | 10 | 2 | 4 | 5 | 6 | **7** |

- Slow start doubles the window from 2 to 8, the threshold.
- Additive increase takes it to 9 and then 10.
- The timeout at 10 sets the threshold to 5 and the window to 2.
- Slow start gives 4. The next doubling would pass 5, so the window becomes 5 and then grows by 1 each time.

The window is **7 MSS** for the tenth transmission.

## Key facts

- The receiver window protects the receiver. The congestion window protects the network.
- Slow start doubles the window each round trip. Congestion avoidance adds 1 MSS each round trip.
- On congestion, the threshold becomes half of the current window.

## Commonly confused

- **Slow start:** It starts small but grows exponentially. It is not slow growth.
- **Timeout and three duplicate ACKs:** A timeout suggests heavier congestion. After duplicate ACKs, Reno halves the window instead of restarting.

## Prerequisites

- [TCP Services and Segment Format](./tcp-segment.md)
- [Flow Control and ARQ](../data-link-layer/flow-control-and-arq.md)
