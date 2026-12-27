---
title: Multiplexing
subject: cn
topic: physical-layer
source: CN notes.pdf
source_pages: [15]
printed_pages: ["8.16"]
status: in_review
---

# Multiplexing

A link often has far more capacity than one pair of nodes can use. **Multiplexing** combines several signals into one so that they share the link.

## Frequency division multiplexing (FDM)

FDM is possible when the bandwidth of the medium is greater than the total bandwidth of the signals. Each source is given its own **frequency range**, and all of them transmit at the same time. Unused gaps, called **guard bands**, separate neighbouring ranges to prevent overlap. Cable TV is an example.

> **[Added]** For $n$ channels, there are $n-1$ guard bands. Four 4 kHz channels with 1 kHz guard bands need $4 \times 4 + 3 \times 1 = 19$ kHz.
>
> **Worked FDM example:** Multiplex 5 voice channels of 4 kHz each with 1 kHz guard bands starting at 0 kHz. Total bandwidth is $5 \times 4 + (5 - 1) \times 1 = 24$ kHz:
>
> | Channel | Frequency band (kHz) | Guard band after (kHz) |
> | --- | --- | --- |
> | 1 | 0–4 | 4–5 |
> | 2 | 5–9 | 9–10 |
> | 3 | 10–14 | 14–15 |
> | 4 | 15–19 | 19–20 |
> | 5 | 20–24 | — |

## Time division multiplexing (TDM)

TDM is possible when the data rate of the medium is greater than the total data rate of the sources. Each source gets the whole link for a short **time slot**, in turn.

### Synchronous TDM

Slots are fixed in advance. Each source has its own slot in every frame, and the slot is sent **even if the source has nothing to send**, so capacity can be wasted. A fast source may be given several slots per frame.

### Asynchronous (statistical) TDM

Slots are given out dynamically to the sources that have data, so none are wasted. Because a slot no longer identifies its source by position, each slot must carry the source's **address**.

![Sources A, B, C and D share a link. In synchronous TDM each frame has four slots and some are empty. In asynchronous TDM only sources with data get a slot, and each slot carries an address](./assets/tdm.svg)

| | FDM | Synchronous TDM | Asynchronous TDM |
| --- | --- | --- | --- |
| What is divided | Frequency | Time, in fixed slots | Time, on demand |
| Idle source | Its band is unused | Its slot is sent empty | No slot is used |
| Overhead | Guard bands | Synchronization | An address in each slot |

> **[Added]** **Worked synchronous TDM example:** Four sources each generate 2 kbps, and the multiplexer interleaves **1 byte (8 bits)** per source per frame.
>
> | Quantity | Calculation | Value |
> | --- | --- | --- |
> | Data bits per frame | $4 \times 8$ | 32 bits (4 slots) |
> | Frame rate | $2000 / 8$ | 250 frames/s |
> | Frame duration | $1 / 250\text{ s}$ | 4 ms (1 ms per slot) |
> | Output bitrate (no sync bit) | $32 \times 250$ | 8 kbps |
> | Output bitrate (+1 sync bit/frame) | $(32 + 1) \times 250$ | 8.25 kbps |

## Key facts

- In FDM, sources transmit at the same time on different frequencies.
- In TDM, sources take turns using the whole bandwidth.
- Asynchronous TDM avoids empty slots but needs an address in each slot.

## Commonly confused

- **Asynchronous TDM and asynchronous transmission:** The first shares a link between sources. The second sends single bytes with start and stop bits.

## Prerequisites

- [Links and Transmission Modes](./links-and-transmission-modes.md)
