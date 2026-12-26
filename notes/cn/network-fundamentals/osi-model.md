---
title: OSI Reference Model
subject: cn
topic: network-fundamentals
source: CN notes.pdf
source_pages: [4, 5, 6, 7]
printed_pages: ["8.5", "8.6", "8.7", "8.8"]
status: in_review
---

# OSI Reference Model

The **Open Systems Interconnection (OSI)** model describes how a network operates by dividing the work into seven layers. It is not a network standard itself. It is a guideline for creating standards.

## The seven layers

| Layer | Name | Main job | Unit of data |
| --- | --- | --- | --- |
| 7 | Application | Gives user programs access to the network | Data |
| 6 | Presentation | Formats data for exchange between applications | Data |
| 5 | Session | Manages and synchronizes dialogues | Data |
| 4 | Transport | Process-to-process delivery using port numbers | Segment |
| 3 | Network | Moves packets between networks using logical addresses | Packet |
| 2 | Data link | Moves frames across one link using physical addresses | Frame |
| 1 | Physical | Sends raw bits over the medium | Bit |

### Physical layer

Covers cabling, other media and the interface hardware. It turns bits into signals, sends them, and turns the received signals back into bits. It does not examine, validate or change the bits.

### Data link layer

Places data from the layer above into **frames** and adds the **physical address**, also called the **MAC address**, which is built into the network interface card. The receiver compares the frame's destination address with its own and discards frames meant for others. This layer is implemented in both hardware and software.

### Network layer

Directs traffic to a node that is not on the local link. It uses **logical addresses**, such as IP addresses, which are assigned in software and can be hierarchical. The unit is the **packet**, and the device that works at this layer is the **router**. A router reads the packet's logical destination address and forwards the packet to the destination or to another router.

> **[Corrected]** The source says that a router may have at most 255 nodes and that only one router handles all addresses beginning with a given first number. Neither is a rule. The number of hosts depends on the network prefix, and routers forward by prefix.

### Transport layer

Divides data into **segments** and labels them with **port numbers**, so that many programs can use the network at once. Protocols at this layer can also provide reliability by checking a checksum and arranging for damaged data to be sent again.

### Session layer

Sets up, manages and synchronizes dialogues between applications. Keeping live audio and video in step is an example.

### Presentation and application layers

The **presentation layer** handles the format of information.

> **[Added]** Translation between data formats, encryption and compression are normally listed as presentation layer jobs.

The **application layer** contains the protocols that user programs rely on, such as HTTP, FTP, SMTP and SSH.

> **[Corrected]** The source describes HTTP as secure transfer. Plain HTTP is not encrypted. HTTPS is HTTP carried over TLS.

## Encapsulation

Data starts at the application layer of the sender, travels down through the layers, crosses the medium, and travels back up to the application layer of the receiver. Each layer on the way down wraps the data with its own header. The matching layer on the other side reads and removes it.

![Data passing down the sender's seven layers, across the medium and up the receiver's seven layers, with the unit of data at each layer](./assets/osi-layers.svg)

A protocol at one layer depends on the layers below it. An application layer protocol cannot work on a node without the lower layers.

## Key facts

- From layer 1 to layer 7: physical, data link, network, transport, session, presentation, application.
- The units at layers 1 to 4 are bits, frames, packets and segments.
- Physical (MAC) addresses belong to layer 2, logical (IP) addresses to layer 3 and port numbers to layer 4.
- The data link layer spans hardware and software.

## Commonly confused

- **MAC address and IP address:** A MAC address is fixed to the interface card and used on one link. An IP address is assigned in software, is hierarchical and is used across networks.
- **Data link and transport layers:** The data link layer works between neighbouring nodes. The transport layer works between processes on the end hosts.

## Prerequisites

- [Network Types and Topologies](./network-types-and-topologies.md)
