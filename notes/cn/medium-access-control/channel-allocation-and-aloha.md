---
title: Channel Allocation and ALOHA
subject: cn
topic: medium-access-control
source: CN notes.pdf
source_pages: [8, 12, 16]
printed_pages: ["8.9", "8.13", "8.17"]
status: in_review
---

# Channel Allocation and ALOHA

On a **broadcast channel**, all stations share one medium, and every station hears each transmission. If two stations transmit at the same time, their frames **collide** and are damaged.

The data link layer is divided into two sublayers. The upper one is **logical link control (LLC)**. The lower one is **medium access control (MAC)**, which decides who may transmit.

## Strategies

1. **Contention:** Any station may try to use the channel. Collisions are dealt with afterwards. ALOHA and CSMA work this way.
2. **Taking turns:** Only the station holding a **token** may transmit. Token ring works this way.
3. **Reservation:** Stations reserve the channel in advance. This is used in slotted systems.

## Pure ALOHA

ALOHA was designed to link computers on several islands by radio. The rule is simple: a station with a frame transmits it at once, without checking the channel. If no acknowledgement arrives in a set time, it sends the frame again.

> **[Added]** The station waits for a random time before resending. Otherwise the same frames would collide again.

It works on small networks with light traffic, but fails when many stations are active.

## Slotted ALOHA

Time is divided into slots, each long enough for one frame. A station may begin to transmit **only at the start of a slot**. Collisions happen only between stations that choose the same slot, so there are far fewer of them. The stations' clocks must be synchronized.

## Throughput

> **[Added]** Let $T$ be the time to send one frame and $G$ the average number of frames attempted per frame time.
>
> | | Pure ALOHA | Slotted ALOHA |
> | --- | --- | --- |
> | Vulnerable time | $2T$ | $T$ |
> | Throughput | $S = Ge^{-2G}$ | $S = Ge^{-G}$ |
> | Best load | $G = 0.5$ | $G = 1$ |
> | Maximum throughput | $1/(2e) \approx 18.4\%$ | $1/e \approx 36.8\%$ |
>
> **Worked example (100 kbps channel, 1000-bit frames):** Maximum raw rate is $100000 / 1000 = 100$ frames/s.
>
> | Offered load $G$ | Pure ALOHA $S = Ge^{-2G}$ | Pure throughput | Slotted ALOHA $S = Ge^{-G}$ | Slotted throughput |
> | --- | --- | --- | --- | --- |
> | 0.5 | 18.39% (**peak**) | 18.39 kbps (18.39 frames/s) | 30.33% | 30.33 kbps (30.33 frames/s) |
> | 1.0 | 13.53% | 13.53 kbps (13.53 frames/s) | 36.79% (**peak**) | 36.79 kbps (36.79 frames/s) |
> | 2.0 | 3.66% | 3.66 kbps (3.66 frames/s) | 27.07% | 27.07 kbps (27.07 frames/s) |

## Key facts

- Pure ALOHA transmits at any time. Slotted ALOHA transmits only at slot boundaries.
- Slotted ALOHA doubles the maximum throughput of pure ALOHA, from about 18.4% to about 36.8%.
- MAC is the lower sublayer of the data link layer, and LLC is the upper one.

## Commonly confused

- **ALOHA and CSMA:** ALOHA does not listen before sending. CSMA does.
- **Medium access control and MAC address:** The first is the sublayer that controls access. The second is the physical address used in its frames.

## Prerequisites

- [Framing](../data-link-layer/framing.md)
