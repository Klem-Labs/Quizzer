---
title: TCP Services and Segment Format
subject: cn
topic: transport-layer
source: CN notes.pdf
source_pages: [36, 37]
printed_pages: ["8.37", "8.38"]
status: in_review
---

# TCP Services and Segment Format

The **Transmission Control Protocol (TCP)** is:

- **Connection-oriented:** It sets up a virtual connection, transfers data and then releases the connection. IP carries the segments below it, and no physical path is reserved.
- **Reliable:** It uses acknowledgements, detects duplicates, resends lost segments and delivers bytes in order.
- **Stream-oriented:** The sender writes a stream of bytes, and the receiver reads a stream of bytes. Message boundaries are not kept.
- **Full duplex:** Data can flow in both directions at once. Each side has a sending and a receiving buffer.

> **[Corrected]** The source says that TCP cannot be used for real-time applications because its header length varies. The real reason is delay: resending lost data and waiting to restore the order hold up newer data.

## Segment format

A TCP packet is called a **segment**. Its header is 20 bytes without options and up to 60 bytes with them.

![TCP header drawn in rows of 32 bits: source and destination ports; sequence number; acknowledgement number; HLEN, reserved, six control flags and window size; checksum and urgent pointer; options and padding](./assets/tcp-header.svg)

| Field | Bits | Purpose |
| --- | --- | --- |
| Source port, destination port | 16 each | The two processes |
| Sequence number | 32 | Number of the **first data byte** in the segment |
| Acknowledgement number | 32 | Number of the **next byte expected** |
| HLEN | 4 | Header length in 4-byte words, from 5 to 15 |
| Reserved | 6 | For future use |
| Control flags | 6 | See below |
| Window size | 16 | Bytes the receiver can accept, up to 65,535 |
| Checksum | 16 | Mandatory. Calculated as in UDP, with protocol number 6 |
| Urgent pointer | 16 | Valid only when URG is set |
| Options and padding | 0 to 320 | Padding makes the header a multiple of 32 bits |

### Sequence and acknowledgement numbers

TCP numbers **bytes**, not segments. Each direction starts from its own randomly chosen **initial sequence number (ISN)**.

Acknowledgements are **cumulative**. If a receiver has correctly received every byte up to $x$, it sends the acknowledgement number $x + 1$.

> **[Added]** A segment with sequence number 1001 and 500 bytes of data carries bytes 1001 to 1500. Its acknowledgement number is 1501.

### Control flags

| Flag | Meaning |
| --- | --- |
| URG | The urgent pointer is valid |
| ACK | The acknowledgement number is valid |
| PSH | Pass the data to the application at once |
| RST | Reset the connection or refuse it |
| SYN | Synchronize sequence numbers when connecting |
| FIN | The sender has no more data |

ACK is not set in the first segment of a connection, because there is nothing to acknowledge yet.

## Key facts

- The TCP header is 20 to 60 bytes long.
- The sequence number is that of the first data byte. The acknowledgement number is that of the next byte expected.
- The TCP checksum is mandatory.
- The window size field is set by the receiver.

## Commonly confused

- **Sequence number and segment number:** TCP counts bytes. Two consecutive 1000-byte segments have sequence numbers that differ by 1000.
- **PSH and URG:** PSH asks for prompt delivery in the normal order. URG marks data that should be read out of order.

## Prerequisites

- [Transport Layer, Ports and Sockets](./ports-and-sockets.md)
