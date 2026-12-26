---
title: Line Encoding
subject: cn
topic: physical-layer
source: CN notes.pdf
source_pages: [11, 13]
printed_pages: ["8.12", "8.14"]
status: in_review
---

# Line Encoding

A **digital signal** is a sequence of discrete voltage pulses. **Line encoding** decides how data bits are mapped to those pulses. A good code makes it easy for the receiver to recover both the data and the clock.

## Non-return-to-zero (NRZ)

The voltage stays constant for the whole bit interval.

**Weakness:** A long run with no change in voltage gives the receiver no transitions to synchronize on, so it can lose count of the bits.

### NRZ-L (level)

The voltage level itself represents the bit, for example high for 1 and low for 0. The signal changes only when the data changes from 0 to 1 or from 1 to 0.

> **[Corrected]** The source says that NRZ-L looks like return-to-zero apart from the first bit. It does not. In return-to-zero, the signal goes back to zero in the middle of each bit. In NRZ-L, it holds its level for the whole bit.

### NRZ-I (inverted)

A **transition at the start** of the bit interval represents 1, and no transition represents 0. This is **differential encoding**: the information is in the change, not in the level.

> **[Added]** NRZ-I still loses synchronization on a long run of 0s, but not on a long run of 1s.

## Manchester encoding

Every bit has a transition **in the middle** of its interval, so the receiver can always recover the clock. Ethernet (IEEE 802.3) at 10 Mbps uses it.

| Convention | 1 | 0 |
| --- | --- | --- |
| Used in the source | High to low | Low to high |
| IEEE 802.3 | Low to high | High to low |

> **[Corrected]** The source gives only the first convention and says that the transitions do not depend on the data. In fact the *direction* of the middle transition carries the bit. IEEE 802.3 uses the second convention.

In both conventions, the pairs high-high and low-low never occur in data. They are **coding violations**, so they can be used to mark the boundaries of a frame.

> **[Added]** Manchester encoding may need two signal changes per bit, so its baud rate can be twice its bit rate. A 10 Mbps Manchester signal can reach 20 Mbaud.

**Differential Manchester** encoding, used by token ring, keeps the middle transition for the clock. A transition at the start of the interval represents 0, and no transition there represents 1.

## Key facts

- NRZ has no guaranteed transitions, so it can lose synchronization.
- NRZ-I represents a 1 by a change and a 0 by no change.
- Manchester encoding guarantees one transition in the middle of every bit.
- Classic Ethernet uses Manchester encoding. Token ring uses differential Manchester encoding.

## Commonly confused

- **NRZ-L and NRZ-I:** In NRZ-L the level gives the bit. In NRZ-I the change gives the bit.
- **Bit rate and baud rate:** Bit rate counts bits per second. Baud rate counts signal elements per second.

## Prerequisites

- [Links and Transmission Modes](./links-and-transmission-modes.md)
