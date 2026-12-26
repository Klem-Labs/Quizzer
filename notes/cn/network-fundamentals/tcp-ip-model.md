---
title: TCP/IP Model
subject: cn
topic: network-fundamentals
source: CN notes.pdf
source_pages: [7, 36]
printed_pages: ["8.8", "8.37"]
status: in_review
---

# TCP/IP Model

**TCP/IP** is the network model used by the Internet. Its main aims are to connect multiple networks and to keep a connection intact while the two end machines are working.

## Layers

| TCP/IP layer | Matching OSI layers | Example protocols |
| --- | --- | --- |
| Application | Application, presentation, session | HTTP, FTP, SMTP, DNS |
| Transport | Transport | TCP, UDP |
| Network (internet) | Network | IP, ICMP |
| Host-to-network | Data link, physical | Ethernet |

> **[Corrected]** The source's comparison table lists 5 layers, while its figure shows the 4 above. Both counts are in use. The 5-layer version splits host-to-network into data link and physical.

IP sits at the network layer (OSI layer 3) and TCP at the transport layer (OSI layer 4).

## TCP/IP and OSI compared

| OSI | TCP/IP |
| --- | --- |
| 7 layers | 4 or 5 layers |
| A theoretical reference model | Built from protocols already in use |
| Separate session and presentation layers | These jobs belong to the application |
| Less flexible | More flexible |
| Does not define multicasting | Defines multicasting clearly |

> **[Added]** The original OSI model offers both connectionless and connection-oriented service at the network layer. TCP/IP offers only connectionless service there (IP) and gives applications the choice at the transport layer (UDP or TCP).

## Key facts

- The TCP/IP application layer covers the top three OSI layers.
- The host-to-network layer covers the OSI data link and physical layers.
- OSI is mainly a reference model. The Internet runs on TCP/IP.

## Commonly confused

- **4 or 5 layers:** The 5-layer version only separates data link from physical. The protocols are the same.
- **TCP/IP and TCP:** TCP/IP names the whole model. TCP is one transport protocol in it.

## Prerequisites

- [OSI Reference Model](./osi-model.md)
