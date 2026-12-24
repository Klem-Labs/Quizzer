---
title: I/O Buffering
subject: os
topic: io-and-disk-scheduling
source: operating systems.pdf
source_pages: [80, 81]
printed_pages: ["7.81", "7.82"]
status: in_review
---

# I/O Buffering

In **buffering**, we perform input transfers in advance of requests being made and perform output transfers some time after the request is made.

## No buffering

![Data move directly from the I/O device to the user process](./assets/no-buffering.svg)

Data move directly between the device and the user process.

## Single buffering

![Data move from the I/O device into one OS buffer and are then moved to the user process](./assets/single-buffering.svg)

- When a user process issues an I/O request, the OS assigns a buffer in the system portion of main memory to the operation.
- Provides a speed-up compared to the lack of system buffering.
- For block-oriented devices, input transfers are made to the system buffer. When the transfer is complete, the process moves the block into user space and immediately requests another block. Block-oriented output is similar.
- For stream-oriented I/O, the single buffering scheme can be used in a line-at-a-time fashion or a byte-at-a-time fashion.

Suppose that $T$ is the time required to input one block, $C$ is the computation time that intervenes between input requests, and $M$ is the time required to move the data from the system buffer to user memory.

- Without buffering, the execution time per block = $T + C$
- With a single buffer, the execution time per block = $\max[C, T] + M$

## Double buffering

![The device fills one OS buffer while the process empties the other, and the two are then swapped](./assets/double-buffering.svg)

- An improvement over a single buffer.
- A process transfers data to (or from) one buffer while the OS empties (or fills) the other. This is known as **double buffering** or **buffer swapping**.
- For block-oriented transfer, the estimated execution time per block is $\max[C, T]$.
- The stream-oriented transfer may be line-at-a-time or byte-at-a-time.

## Circular buffering

![The device fills and the process empties buffers arranged in a circle](./assets/circular-buffering.svg)

Here, more than two buffers are used. Each individual buffer is one unit of the circular buffer.

> **[Added]** This helps when the process performs rapid bursts of I/O that two buffers cannot absorb. It works like the bounded-buffer producer-consumer problem.

## Comparison

| Scheme | Execution time per block |
| --- | --- |
| No buffering | $T + C$ |
| Single buffer | $\max[C, T] + M$ |
| Double buffer | $\max[C, T]$ |

**[Added] Example:** With T = 100 µs, C = 60 µs and M = 5 µs, the times per block are 160 µs, 105 µs and 100 µs.

## Automatic and explicit buffering

> **[Added]** These terms describe the message queue between a sender and a receiver, rather than a device buffer.

- **Automatic buffering:** An indefinite-length queue is provided. The sender never blocks to copy a message. There are no specifications for how automatic buffering is provided. One method is to reserve a large amount of memory. In this method, most of the memory is wasted.
- **Explicit buffering:** The size of the queue is specified. The sender will block if the requested space is more than available. In this scheme, memory wastage is less likely to happen.

## Key facts

- A single buffer overlaps computing with the next input, but adds the move time $M$.
- With automatic buffering the sender never blocks. With explicit buffering it may.

## Commonly confused

- **Double and circular buffering:** double buffering uses exactly two buffers. Circular buffering uses more than two.

## Prerequisites

- [I/O System Structure](./io-system-structure.md)
