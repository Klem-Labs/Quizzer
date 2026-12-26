---
title: Application Layer Basics
subject: cn
topic: application-layer
source: CN notes.pdf
source_pages: [40, 41, 42]
printed_pages: ["8.41", "8.42", "8.43"]
status: in_review
---

# Application Layer Basics

The **application layer** is the top layer of both the OSI and TCP/IP models. It provides the interface between the programs people use and the network that carries their messages.

## Application, service and protocol

One name can refer to three different things. "Telnet", for example, can be:

- the **application**, the program the user runs
- the **service**, which connects the program to the network and prepares its data
- the **protocol**, the rules and formats that both sides follow

## What an application protocol defines

- The types of message, such as requests, responses and errors
- The structure of each message
- The order of the dialogue, including which response each message expects

Both ends must use matching protocols. One application may use several. Loading a single web page, for instance, can take many separate requests.

A server usually handles many clients at the same time, and must keep their requests separate.

## Common protocols and ports

Servers use well-known ports, so clients know where to reach them.

| Protocol | Purpose | Transport | Port |
| --- | --- | --- | --- |
| FTP | File transfer | TCP | 20 (data), 21 (control) |
| Telnet | Remote terminal | TCP | 23 |
| SMTP | Sending mail | TCP | 25 |
| DNS | Name resolution | UDP and TCP | 53 |
| DHCP | Automatic host configuration | UDP | 67 (server), 68 (client) |
| TFTP | Simple file transfer | UDP | 69 |
| HTTP | Web pages | TCP | 80 |
| POP3 | Fetching mail | TCP | 110 |
| SNMP | Network management | UDP | 161 |

> **[Corrected]** The source lists POP under UDP port 110 in one place and TCP port 110 in another. POP3 uses TCP.

> **[Added]** Others worth knowing are SSH (TCP 22), IMAP (TCP 143) and HTTPS (TCP 443).

**Telnet** gives remote access to servers and network devices.

> **[Added]** Telnet sends everything, including passwords, as plain text. SSH encrypts the session and has replaced it.

## Key facts

- The application layer is layer 7 of the OSI model.
- Matching protocols are needed at both ends.
- FTP is the only protocol in the table that uses two TCP ports.

## Commonly confused

- **Application layer and application program:** A web browser is a program. HTTP is the application layer protocol it uses.
- **Client and server ports:** The server uses a well-known port. The client normally uses a temporary one.

## Prerequisites

- [TCP/IP Model](../network-fundamentals/tcp-ip-model.md)
- [Transport Layer, Ports and Sockets](../transport-layer/ports-and-sockets.md)
