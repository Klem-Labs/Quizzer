---
title: Transport Layer, Ports and Sockets
subject: cn
topic: transport-layer
source: CN notes.pdf
source_pages: [35]
printed_pages: ["8.36"]
status: in_review
---

# Transport Layer, Ports and Sockets

The network layer delivers packets from host to host. Real communication, however, takes place between two programs, or **processes**. The **transport layer** provides **process-to-process delivery**.

## Port numbers

A transport layer address is a **port number**, a 16-bit integer from 0 to 65,535. The destination port is needed for delivery, and the source port is needed for the reply.

The Internet Assigned Numbers Authority (IANA) divides the range:

| Range | Name | Use |
| --- | --- | --- |
| 0 to 1023 | **Well-known** | Standard services |
| 1024 to 49,151 | **Registered** | Registered applications |
| 49,152 to 65,535 | **Dynamic, private or ephemeral** | Temporary client ports |

## Socket address

An IP address identifies a host, and a port number identifies a process on it. The two together form a **socket address**, such as `192.53.52.1` with port `59`.

> **[Added]** A TCP connection is identified by four values: source IP address, source port, destination IP address and destination port. This is how one server port can serve many clients at once.

## Transport protocols

| | UDP | TCP |
| --- | --- | --- |
| Connection | Connectionless | Connection-oriented |
| Reliability | None | Acknowledgements and retransmission |
| Order | Not guaranteed | Guaranteed |
| Flow control | No | Yes |
| Congestion control | No | Yes |
| Data handled as | Separate messages | A stream of bytes |
| Header | 8 bytes, fixed | 20 to 60 bytes |

A third protocol at this layer is the Stream Control Transmission Protocol (SCTP).

## Key facts

- Port numbers have 16 bits. Well-known ports are 0 to 1023.
- Socket address = IP address + port number.
- The transport layer delivers from process to process.

## Commonly confused

- **IP address, MAC address and port:** The MAC address identifies an interface on a link, the IP address a host and the port a process.
- **Registered and ephemeral ports:** Registered ports are listed for applications. Ephemeral ports are picked for temporary use by clients.

## Prerequisites

- [OSI Reference Model](../network-fundamentals/osi-model.md)
