---
title: Framing
subject: cn
topic: data-link-layer
source: CN notes.pdf
source_pages: [12, 13]
printed_pages: ["8.13", "8.14"]
status: in_review
---

# Framing

The **data link layer** sits between the physical and network layers. Its functions are:

1. **Framing:** grouping bits into frames
2. **Physical addressing**
3. **Flow control:** stopping a fast sender from overwhelming a slow receiver
4. **Error control:** detecting errors and arranging retransmission
5. **Access control:** deciding who may use a shared medium

## Why framing is needed

The physical layer delivers only a stream of bits. The receiver must be able to find where each frame starts and ends. There are five methods.

### Time gaps

Idle time separates frames, as spaces separate words. It is risky, because the network does not guarantee timing.

### Character count

A field in the header gives the number of characters in the frame. The count includes the count field itself.

**Weakness:** If a count is damaged, the receiver loses its place and cannot find the start of any later frame.

### Starting and ending characters, with character stuffing

Each frame starts with the ASCII characters DLE STX and ends with DLE ETX. If the receiver loses its place, it looks for the next pair.

> **[Added]** If the character DLE occurs in the data, the sender inserts a second DLE before it, and the receiver removes it.

### Starting and ending flags, with bit stuffing

Each frame begins and ends with the flag `01111110`.

- **Sender:** After every five consecutive 1s in the data, insert a 0.
- **Receiver:** After five consecutive 1s, look at the next bit. If it is 0, delete it. If it is 1 and the bit after that is 0, the pattern is a flag.

For example, the data `01111110` is sent as `011111010`, so it can never be mistaken for a flag. This method works with any number of bits per character.

> **[Added]** The 0 is inserted after five 1s whatever bit comes next. The data `0111110` is sent as `01111100`.

**Byte stuffing** does the same job for byte-oriented protocols. An escape byte is placed before any data byte that looks like a flag, and before any escape byte in the data.

### Physical layer coding violations

This works when the line code has unused signal patterns. In Manchester encoding, high-high and low-low never represent data, so they can mark frame boundaries.

## Key facts

- The five framing methods are time gaps, character count, character stuffing, bit stuffing and coding violations.
- Bit stuffing inserts a 0 after five consecutive 1s, not six.
- A damaged count field destroys synchronization in the character count method.

## Commonly confused

- **Bit stuffing and padding:** Stuffing hides flag patterns in the data. Padding fills a frame up to its minimum size.

## Prerequisites

- [OSI Reference Model](../network-fundamentals/osi-model.md)
- [Line Encoding](../physical-layer/line-encoding.md)
