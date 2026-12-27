---
title: Flow Control and ARQ
subject: cn
topic: data-link-layer
source: CN notes.pdf
source_pages: [14, 15]
printed_pages: ["8.15", "8.16"]
status: in_review
---

# Flow Control and ARQ

**Flow control** limits how much data the sender may transmit before it must wait for an acknowledgement (ACK), so that a fast sender does not overwhelm a slow receiver.

**Error control** at this layer is usually **automatic repeat request (ARQ)**: when an error is detected or an ACK does not arrive in time, frames are sent again.

| Channel | Protocols |
| --- | --- |
| Noiseless (error-free) | Simplest, stop-and-wait |
| Noisy (errors occur) | Stop-and-wait ARQ, Go-Back-N ARQ, Selective Repeat ARQ |

A **negative acknowledgement (NAK)** reports a damaged frame. When data flows both ways, an ACK can be carried inside a data frame travelling in the other direction. This is called **piggybacking**.

## Stop-and-wait ARQ

The sender transmits one frame and waits for its ACK. It keeps a copy of the frame and sends it again if a timer expires.

- The window size is 1.
- Only the sequence numbers 0 and 1 are needed. They let the receiver recognise a duplicate after a lost ACK.

Let $L$ be the frame size in bits, $B$ the bandwidth and $R$ the round-trip time. Let $a$ be the propagation time divided by the transmission time. Ignoring the ACK's transmission time,

$$\text{Utilization} = \frac{L}{L + BR} = \frac{1}{1 + 2a}$$

- If $L < BR$, the efficiency is below 50%.
- If $L = BR$, it is exactly 50%.
- If $L > BR$, it is above 50%.

> **[Corrected]** The source states the first and third results the other way round.

**Example:** On a 1 Mbps link with a round-trip time of 20 ms, $BR = 20000$ bits. A 1000-bit frame gives a utilization of $1000 / 21000 \approx 4.8\%$. Stop-and-wait wastes most of such a link.

## Sliding window

To fill the link, the sender transmits several frames before it needs an ACK. The **window** is the range of sequence numbers it may have outstanding. With $m$ bits, sequence numbers run from 0 to $2^m - 1$ and then repeat.

> **[Added]** Without errors, a window of $W$ frames gives a utilization of $\min\left(1, \dfrac{W}{1 + 2a}\right)$. A window of at least $1 + 2a$ frames keeps the link full.
>
> **Worked example (utilization and minimum window):** On the same 1 Mbps link with $\text{RTT} = 20$ ms and $L = 1000$-bit frames:
>
> - Transmission time: $T_t = L / B = 1000 / 10^6 = 1$ ms.
> - One-way propagation time: $T_p = \text{RTT} / 2 = 10$ ms, so $a = T_p / T_t = 10$.
> - Stop-and-wait utilization: $1 / (1 + 2a) = 1 / 21 \approx 4.76\%$.
> - Minimum sender window for 100% utilization: $W_{\min} = 1 + 2a = 21$ frames.
>
> | Protocol | Window constraint | Inequality | Minimum sequence bits $m$ | Max window with $m$ bits |
> | --- | --- | --- | --- | --- |
> | Go-Back-N | $W_s \le 2^m - 1$ | $2^m - 1 \ge 21$ | **5** | 31 |
> | Selective Repeat | $W_s \le 2^{m-1}$ | $2^{m-1} \ge 21$ | **6** | 32 |

## Go-Back-N ARQ

- Sender window: at most $2^m - 1$. Receiver window: 1.
- The receiver accepts frames only in order and discards every other frame.
- ACKs are **cumulative**: one ACK confirms all frames before it.
- When a frame is lost or damaged, the sender resends **that frame and every later frame** it has already sent.

> **[Corrected]** The source says that a lost ACK also makes the sender resend all its packets. Because ACKs are cumulative, a later ACK can cover the lost one. The sender goes back only if its timer expires first.

With packet loss probability $p$ and a window of $w$ frames large enough to keep the link full, the efficiency is

$$\frac{1 - p}{1 - p + pw}$$

## Selective Repeat ARQ

- Sender and receiver windows are equal, and each is at most $2^{m-1}$, half of the sequence numbers.
- The receiver accepts and buffers frames that arrive out of order.
- Only the frame that was lost or damaged is resent. A NAK names that frame.
- It suits noisy links, but the receiver is more complex.

## Comparison

| | Stop-and-wait | Go-Back-N | Selective Repeat |
| --- | --- | --- | --- |
| Sender window | 1 | $2^m - 1$ | $2^{m-1}$ |
| Receiver window | 1 | 1 | $2^{m-1}$ |
| Out-of-order frames | Not possible | Discarded | Buffered |
| Resent after a loss | The one frame | That frame and all later ones | Only that frame |

If there are $N$ sequence numbers in total, the largest sender window is $N - 1$ for Go-Back-N and $N/2$ for Selective Repeat.

> **[Added]** The limits prevent old and new frames from being confused. If the Go-Back-N window were $2^m$ and all ACKs were lost, the receiver would accept a resent frame as a new one.

## Key facts

- Stop-and-wait utilization is $1/(1+2a)$.
- Go-Back-N: sender window up to $2^m - 1$, receiver window 1.
- Selective Repeat: both windows up to $2^{m-1}$.
- Piggybacking carries ACKs inside data frames.

## Commonly confused

- **Highest sequence number and number of sequence numbers:** With $m = 3$, the highest is 7 but there are 8.
- **Flow control and error control:** Flow control protects the receiver from too much data. Error control recovers damaged or lost data.

## Prerequisites

- [Error Detection and Correction](./error-detection-and-correction.md)
