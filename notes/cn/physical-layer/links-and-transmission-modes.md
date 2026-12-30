---
title: Links and Transmission Modes
subject: cn
topic: physical-layer
source: CN notes.pdf
source_pages: [11, 12]
printed_pages: ["8.12", "8.13"]
status: in_review
---

# Links and Transmission Modes

## Direction of communication

| Mode | Direction | Example |
| --- | --- | --- |
| **Simplex** | One direction only | TV broadcasting |
| **Half duplex** | Both directions, one at a time | Walkie-talkie |
| **Full duplex** | Both directions at the same time | Telephone network |

## Number of receivers

- **Point-to-point:** The link joins exactly two nodes.
- **Multipoint:** Several nodes share the link, and every node can receive the signal. This is also called broadcast.

## Parallel and serial transmission

- **Parallel:** All bits of a byte are sent at once on separate wires. It gives high bandwidth but is expensive, and keeping the bits in step becomes difficult over distance. It suits devices that are close together.
- **Serial:** Bits are sent one after another. It is cheaper and suits long distances.

The sender and receiver must agree on the timing of the bits. Serial transmission does this in two ways.

## Asynchronous transmission

Small blocks, usually single bytes, are sent with no fixed timing between them. The idle line is held at **1**.

- A **start bit** of 0 comes before each byte. The change from 1 to 0 tells the receiver that a byte is beginning and resynchronizes its clock.
- A **stop bit** of 1 follows each byte. It lasts 1, 1.5 or 2 bit times and guarantees that the next start bit causes a 1-to-0 change, even when bytes follow one another immediately.

### How a stop bit (`1`) is told apart from a data bit (`1`)

Voltage alone cannot separate them — both are `1`. The receiver tells them apart by **position (bit counting)**:

1. Both sides agree beforehand on the **bit rate** and **frame format** (for example, 1 start + 7 data + 1 parity + 1 stop = 10 bits).
2. On seeing the `1`-to-`0` transition of the start bit, the receiver resets its clock and samples at each fixed bit interval (typically the middle of each bit).
3. It reads the fixed number of data bits (and parity bit, if used), so the very next bit slot is known to be the **stop bit**. If the receiver samples `0` there instead of `1`, it reports a **framing error**.
4. Any `1`s after the stop bit are treated as **idle** until the next `1`-to-`0` edge starts the next byte.

The method is simple and cheap, but the overhead is high. A 7-bit character with 1 start bit, 1 stop bit and 1 parity bit takes 10 bits, so the overhead is $3/10 = 30\%$.

Larger blocks reduce the overhead, but then small clock differences add up. With $n$ bits in a block, the clocks may differ by at most about $50/n$ per cent before a bit is sampled wrongly.

## Synchronous transmission

Large blocks of bits are sent without start and stop bits. The two clocks are kept in step in one of two ways:

1. A separate clock line joins the sender and receiver.
2. The clock is embedded in the data signal, as in biphase (Manchester) coding.

Each block begins and ends with a special bit pattern called a **flag**. The data together with its control information is called a **frame**. Because the flag pattern might also occur inside the data, **stuffing** is used to keep the two apart.

![Comparison of asynchronous and synchronous serial transmission. In asynchronous transmission, each 7-bit character ('A' and 'B') is wrapped in a start bit (0), even parity bit (P), and stop bit (1) separated by a variable idle gap held at 1, giving 30% overhead and resynchronizing the clock on each 1-to-0 edge. In synchronous transmission, a continuous data block is sent inside a single frame delimited by flag bytes (01111110) with header and trailer fields, kept in step by a separate or embedded clock.](./assets/sync-vs-async-transmission.svg)

## Key facts

- The start bit is 0, the stop bit is 1 and the idle line is 1.
- Asynchronous transmission resynchronizes on every byte. Synchronous transmission keeps the clocks in step throughout a block.
- 7 data bits with start, stop and parity bits give an overhead of 30%.

## Commonly confused

- **Half duplex and simplex:** Half duplex allows both directions, but not at the same time. Simplex allows only one direction ever.
- **Overhead of 3 bits on 7:** The overhead is a share of all bits sent, so it is 3 out of 10, not 3 out of 7.

## Prerequisites

- [Transmission Media](./transmission-media.md)
