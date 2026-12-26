---
title: File Transfer Protocol (FTP)
subject: cn
topic: application-layer
source: CN notes.pdf
source_pages: [43, 44]
printed_pages: ["8.44", "8.45"]
status: in_review
---

# File Transfer Protocol (FTP)

**FTP** transfers files between systems over TCP. It uses **two TCP connections**:

| Connection | Server port | Lasts |
| --- | --- | --- |
| **Control** | 21 | The whole session |
| **Data** | 20 | One file transfer |

> **[Added]** Because the control information travels on its own connection, FTP is said to be **out-of-band**. HTTP sends control and data together, **in-band**. Port 20 is used in active mode. In passive mode, the client opens the data connection to a port chosen by the server.

## FTP and TFTP

| | FTP | TFTP |
| --- | --- | --- |
| Transport | TCP | UDP, port 69 |
| Login | User name and password | None |
| Suits | General file transfer | Small, simple files |

## File types

- **ASCII:** The default for text. Each character has 7 bits plus 1 parity bit.
- **EBCDIC:** An 8-bit code used on IBM systems. It has no parity bit.
- **Image:** The file is sent as a continuous stream of bits, with no interpretation. It suits binary files.

## Transmission modes

- **Stream mode:** The default. Data goes to TCP as a continuous stream of bytes.
- **Block mode:** Data goes to TCP in blocks. A 3-byte header comes before each block: 1 byte for the block descriptor and 2 bytes for the size.
- **Compressed mode:** Large files are compressed, usually with **run-length encoding**, which replaces repeated units with one unit and a count.

## Key facts

- FTP uses port 21 for control and port 20 for data.
- The control connection stays open. A data connection is opened for each file.
- TFTP uses UDP and has no login.
- Stream mode is the default.

## Commonly confused

- **File type and transmission mode:** The type says how the contents are represented. The mode says how they are handed to TCP.
- **FTP and HTTP:** FTP needs two connections and keeps state for the session. HTTP uses one connection and is stateless.

## Prerequisites

- [Application Layer Basics](./application-layer-basics.md)
