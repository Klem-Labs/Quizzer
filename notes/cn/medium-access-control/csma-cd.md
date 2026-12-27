---
title: CSMA and CSMA/CD
subject: cn
topic: medium-access-control
source: CN notes.pdf
source_pages: [8, 9]
printed_pages: ["8.9", "8.10"]
status: in_review
---

# CSMA and CSMA/CD

In **Carrier Sense Multiple Access (CSMA)**, a station listens to the channel before it transmits. This makes CSMA perform better than ALOHA.

## Persistence methods

| Method | If the channel is busy | If the channel is idle |
| --- | --- | --- |
| **1-persistent** | Keeps listening, then sends as soon as it is free | Sends at once |
| **Non-persistent** | Waits a random time, then checks again | Sends at once |
| **p-persistent** (slotted) | Waits for the next slot | Sends with probability $p$, or defers to the next slot with probability $1-p$ |

Non-persistent CSMA has fewer collisions, but long waits lower the channel's utilization.

> **[Added]** Collisions still happen in CSMA because of propagation delay. A station may find the channel idle when another station's signal is on the way but has not reached it yet.

## Collision detection

In **CSMA/CD**, a station keeps listening while it transmits. If it detects a collision, it stops, waits and tries again.

> **[Added]** A station that detects a collision also sends a short **jam signal** so that all stations notice it.

### Minimum frame size

A station can detect a collision only while it is still transmitting. In the worst case, the news of a collision takes a full round trip, $2T$, to come back, where $T$ is the one-way propagation time. So

$$\text{Transmission time} \ge 2T, \qquad L_{\min} = 2TB$$

where $B$ is the bandwidth.

> **[Added]** **Example:** For a 1 km cable at 1 Gbps with a signal speed of 200000 km/s, $T = 5\ \mu s$. The minimum frame is $2 \times 5\ \mu s \times 1\ \text{Gbps} = 10000$ bits.
>
> **Classic 10 Mbps Ethernet example:** With cable length $d = 2500$ m and signal speed $v = 2 \times 10^8$ m/s:
>
> - One-way propagation time: $T = d / v = 2500 / (2 \times 10^8) = 12.5\ \mu\text{s}$ (round trip $2T = 25\ \mu\text{s}$).
> - Theoretical minimum frame: $L_{\min} = 2TB = 25\ \mu\text{s} \times 10\text{ Mbps} = 250$ bits (31.25 bytes).
> - IEEE 802.3 fixes the minimum frame at **64 bytes (512 bits)**, giving a 51.2 µs slot time to leave margin for repeater delays and jam detection.
>
> | Bandwidth | Cable length $d$ | Required $L_{\min}$ (at $d = 2500$ m) | Max $d$ if keeping $L_{\min} = 512$ bits |
> | --- | --- | --- | --- |
> | 10 Mbps | 2500 m | 250 bits (standard: 512 bits) | 5120 m (standard limit: 2500 m) |
> | 100 Mbps | 2500 m | 2500 bits (312.5 bytes) | 512 m (standard limit: ~200 m) |

### Binary exponential backoff

After the $n$-th collision in a row, a station waits $K$ slot times, where $K$ is chosen at random from 0 to $2^n - 1$. On 10 Mbps Ethernet, one slot is 51.2 µs. After 10 collisions, the range stops growing at 0 to 1023.

> **[Corrected]** The source gives the slot time as 51.2 ms. It is 51.2 µs, the time to send 512 bits at 10 Mbps.

> **[Added]** After 16 collisions, Ethernet gives up and reports an error.

## Efficiency

Suppose $k$ stations are ready, and each transmits in a contention slot with probability $p$. The probability that exactly one of them succeeds is

$$A = kp(1-p)^{k-1}$$

$A$ is largest when $p = 1/k$, and it tends to $1/e$ as $k$ grows. The mean number of slots per contention is $1/A$, which is at most $e$. Each slot lasts $2T$, so the mean contention time is at most $2Te \approx 5.4T$.

For a frame of $F$ bits, bandwidth $B$, cable length $L$ and signal speed $c$, the frame takes $P = F/B$ and $T = L/c$, so

$$\text{Efficiency} = \frac{P}{P + 2T/A} = \frac{1}{1 + 2BLe/(cF)}$$

Longer frames raise the efficiency. A higher bandwidth or a longer cable lowers it.

## Key facts

- CSMA/CD needs a transmission time of at least $2T$.
- After $n$ collisions, $K$ is chosen from 0 to $2^n - 1$, with a limit of 1023.
- The best probability of success per slot tends to $1/e$ for many stations.

## Commonly confused

- **CSMA and CSMA/CD:** CSMA listens before sending. CSMA/CD also listens while sending.
- **1-persistent and p-persistent:** Both sense the channel. When it is idle, 1-persistent always sends, while p-persistent sends only with probability $p$.

## Prerequisites

- [Channel Allocation and ALOHA](./channel-allocation-and-aloha.md)
