---
title: Congestion Control and Traffic Shaping
subject: cn
topic: routing
source: CN notes.pdf
source_pages: [26, 27]
printed_pages: ["8.27", "8.28"]
status: in_review
---

# Congestion Control and Traffic Shaping

**Congestion** occurs when there are too many packets in the network and performance falls. Each node has a queue for every outgoing line. If packets arrive faster than they leave, the queue and the delay keep growing.

## Causes

1. Packets from several input lines suddenly need the same output line.
2. A router's processor is slow.
3. A line has low bandwidth.

## Responses

When a node's buffers fill, it can discard packets that have no buffer space, or slow down its neighbours through flow control. The aim is to keep queues short and to stop throughput from collapsing.

1. **Warn the source:** A congested node sends a control packet that tells source nodes to slow down.
2. **Mark passing packets:** Nodes add congestion information to packets. Packets travelling back towards the source warn it quickly. Packets travelling to the destination let the destination ask the source to slow down.
3. **Share link delays:** Nodes tell others about delays, which can affect how fast new packets are produced. These delays may change too quickly to be useful.

## Traffic shaping

Traffic often comes in bursts, and bursts cause congestion. **Traffic shaping** regulates the average rate at which a host sends.

### Leaky bucket

Each host has a finite queue at its network interface. However fast packets enter, they leave at a **constant rate**. If the bucket is full, new packets are **discarded**.

- For packets of equal size, one packet is sent per clock tick.
- For packets of varying size, a counter is set to $n$ bytes at each tick. Packets are sent as long as they fit in what remains of the counter. Unused bytes are lost at the next tick.

> **[Added]** With $n = 1024$ and packets of 200, 400, 450 and 100 bytes waiting, the first tick sends 200 and 400, leaving 424. The 450-byte packet does not fit, so sending stops, although the 100-byte packet behind it would have fitted.

### Token bucket

Tokens are added to a bucket at a constant rate. A packet must use up a token to be sent. If no token is available, the packet **waits**.

- An idle host saves tokens, up to the size of the bucket. It can then send a **burst**.
- When the bucket is full, new **tokens** are thrown away. Packets are not.

Let the capacity be $C$ bits, the token rate $r$ bps, the maximum output rate $M$ bps and the length of the burst $S$ seconds. During a burst, the host sends the saved tokens and the ones that arrive meanwhile:

$$C + rS = MS \quad\Rightarrow\quad S = \frac{C}{M - r}$$

> **[Corrected]** The source writes these as $C + S = MS$ and $S = C/(M - P)$. The missing term is the token rate $r$.

> **[Added]** **Example:** With $C = 1$ Mb, $r = 2$ Mbps and $M = 10$ Mbps, the longest burst at full speed is $1 / (10 - 2) = 0.125$ s.

A leaky bucket with a higher rate can be placed after a token bucket to limit the peak rate of its bursts.

| | Leaky bucket | Token bucket |
| --- | --- | --- |
| Output | Constant rate | Allows bursts |
| Idle host | Saves nothing | Saves tokens |
| When the bucket is full | Discards packets | Discards tokens |

**[Added]** **Worked leaky bucket vs token bucket burst trace:** Both have steady rate `2` packets/s and capacity `4` (4 queued packets for leaky bucket; 4 saved tokens for token bucket). After an idle period, the token bucket starts full (`2` saved + `2` arriving at the start of $t = 1$ → `4` tokens). Arrivals enqueue up to capacity before draining `2` packets/s in the leaky bucket; in the token bucket, `+2` tokens arrive each second (capped at `4`) and any unsent packets wait in line:

| Second $t$ | Arriving | Leaky bucket: accepted / dropped | Leaky: sent / end queue | Token bucket: start tokens | Token: sent / waiting / end tokens |
| --- | --- | --- | --- | --- | --- |
| 1 | 5 | 4 / **1** | 2 / 2 | 4 | **4** / 1 / 0 |
| 2 | 3 | 2 / **1** | 2 / 2 | 2 | 2 / 2 / 0 |
| 3 | 0 | 0 / 0 | 2 / 0 | 2 | 2 / 0 / 0 |
| 4 | 0 | 0 / 0 | 0 / 0 | 2 | 0 / 0 / 2 |
| 5 | 1 | 1 / 0 | 1 / 0 | 4 | 1 / 0 / 3 |

The leaky bucket caps output strictly at `2` packets/s and drops excess burst packets (`2` dropped). The token bucket absorbs the burst at `4` packets in $t = 1$ using saved tokens and drops **no** packets.

## Key facts

- A leaky bucket gives a constant output rate.
- A token bucket allows bursts up to $S = C/(M - r)$ at the full rate.
- A full leaky bucket loses packets. A full token bucket loses tokens.

## Commonly confused

- **Flow control and congestion control:** Flow control protects one receiver. Congestion control protects the whole network.
- **What fills the bucket:** Packets fill a leaky bucket. Tokens fill a token bucket.

## Prerequisites

- [Routing Basics and Flooding](./routing-basics.md)
