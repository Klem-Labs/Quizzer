---
title: TCP Connection Management
subject: cn
topic: transport-layer
source: CN notes.pdf
source_pages: [37, 38, 39]
printed_pages: ["8.38", "8.39", "8.40"]
status: in_review
---

# TCP Connection Management

A TCP connection has three phases: **establishment**, **data transfer** and **termination**.

## Establishment: three-way handshake

The server first tells its TCP that it is ready to accept connections. This is a **passive open**. A client then asks its TCP to connect. This is an **active open**.

![Three-way handshake: the client sends SYN with sequence number 1000; the server replies SYN and ACK with sequence number 2000 and acknowledgement 1001; the client sends ACK with sequence number 1001 and acknowledgement 2001](./assets/three-way-handshake.svg)

1. **SYN:** The client sends its random initial sequence number, here 1000.
2. **SYN + ACK:** The server sends its own initial sequence number, 2000, and acknowledges the client with 1001.
3. **ACK:** The client acknowledges the server with 2001.

| Segment | Carries data | Sequence numbers used |
| --- | --- | --- |
| SYN | No | 1 |
| SYN + ACK | No | 1 |
| ACK without data | No | 0 |

> **[Added]** An attacker can send many SYN segments and never complete the handshake, filling the server's table of half-open connections. This is a **SYN flood**.

## Data transfer

Both sides can send data and acknowledgements. With the PSH flag, the receiving TCP delivers the data to its process as soon as it arrives. With the URG flag, the sender puts urgent data at the start of the segment so that the receiving program can read it out of order.

## Termination

### Three-way

1. One side, here the client, sends **FIN**.
2. The server replies with **FIN + ACK**, confirming the client's FIN and closing its own direction.
3. The client sends the last **ACK**.

A FIN uses one sequence number if it carries no data.

### Four-way, with half-close

In a **half-close**, one side stops sending but can still receive.

![Four-way termination: the client sends FIN and the server replies ACK; the server can still send data; later the server sends FIN and the client replies ACK](./assets/four-way-termination.svg)

1. The client sends **FIN**. It will send no more data.
2. The server sends **ACK**. The server can still send data to the client.
3. When it has finished, the server sends **FIN**.
4. The client sends **ACK**.

**[Added]** **Worked sequence/ACK trace (3-way handshake + 200-byte transfer + 4-way teardown):** Continuing the initial sequence numbers `1000` (client) and `2000` (server) from above:

| Step | Direction | Flags | Seq | Ack | Payload (bytes) | Seq consumed | Next sender seq |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Client → Server | `SYN` | 1000 | — | 0 | 1 | 1001 |
| 2 | Server → Client | `SYN, ACK` | 2000 | 1001 | 0 | 1 | 2001 |
| 3 | Client → Server | `ACK` | 1001 | 2001 | 0 | 0 | 1001 |
| 4 | Client → Server | `PSH, ACK` | 1001 | 2001 | 200 (`1001–1200`) | 200 | 1201 |
| 5 | Server → Client | `ACK` | 2001 | 1201 | 0 | 0 | 2001 |
| 6 | Client → Server | `FIN, ACK` | 1201 | 2001 | 0 | 1 | 1202 |
| 7 | Server → Client | `ACK` | 2001 | 1202 | 0 | 0 | 2001 (half-close) |
| 8 | Server → Client | `FIN, ACK` | 2001 | 1202 | 0 | 1 | 2002 |
| 9 | Client → Server | `ACK` | 1202 | 2002 | 0 | 0 | 1202 (`TIME-WAIT`) |

## State transition diagram

![TCP states. Client side: closed, SYN-sent, established, FIN-wait-1, FIN-wait-2, time-wait, closed. Server side: closed, listen, SYN-received, established, close-wait, last-ACK, closed](./assets/tcp-states.svg)

| Client state | Leaves it when |
| --- | --- |
| SYN-SENT | SYN + ACK arrives. It sends ACK and enters ESTABLISHED |
| ESTABLISHED | The application finishes. It sends FIN and enters FIN-WAIT-1 |
| FIN-WAIT-1 | The ACK of its FIN arrives. It enters FIN-WAIT-2 |
| FIN-WAIT-2 | The server's FIN arrives. It sends ACK and enters TIME-WAIT |
| TIME-WAIT | A timer expires. It enters CLOSED |

| Server state | Leaves it when |
| --- | --- |
| LISTEN | SYN arrives. It sends SYN + ACK and enters SYN-RECEIVED |
| SYN-RECEIVED | ACK arrives. It enters ESTABLISHED |
| ESTABLISHED | FIN arrives. It sends ACK and enters CLOSE-WAIT |
| CLOSE-WAIT | Its application closes. It sends FIN and enters LAST-ACK |
| LAST-ACK | The last ACK arrives. It enters CLOSED |

**TIME-WAIT** lets delayed segments of the old connection die out.

> **[Added]** It also lets the client send its last ACK again if that ACK is lost. TIME-WAIT is entered by the side that closes first, which may be the server.

## Key facts

- The handshake is SYN, SYN + ACK, ACK.
- SYN and FIN each use one sequence number. An ACK without data uses none.
- After a half-close, data can still flow in the other direction.
- TIME-WAIT belongs to the side that closes first.

## Commonly confused

- **CLOSE-WAIT and TIME-WAIT:** CLOSE-WAIT is the passive side waiting for its own application to close. TIME-WAIT is the active side waiting for old segments to die out.
- **Active open and active close:** The client usually opens the connection. Either side may close it first.

## Prerequisites

- [TCP Services and Segment Format](./tcp-segment.md)
