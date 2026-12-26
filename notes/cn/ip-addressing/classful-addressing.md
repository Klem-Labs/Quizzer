---
title: IPv4 Addresses and Classes
subject: cn
topic: ip-addressing
source: CN notes.pdf
source_pages: [51, 52, 53]
printed_pages: ["8.52", "8.53", "8.54"]
status: in_review
---

# IPv4 Addresses and Classes

Every machine on the Internet needs an address. An **IPv4 address** has 32 bits, written as four **octets** in dotted decimal, such as `216.27.61.137`. Each octet ranges from 0 to 255, so there are $2^{32} = 4{,}294{,}967{,}296$ possible values.

An address has two parts:

- The **network part (net ID)** identifies the network.
- The **host part (host ID)** identifies a machine on that network.

## Address classes

In classful addressing, the leading bits decide the class, and the class fixes the sizes of the two parts.

| Class | Leading bits | First octet | Default mask | Usable networks | Hosts per network | Share of all addresses |
| --- | --- | --- | --- | --- | --- | --- |
| A | 0 | 1 to 126 | /8 | $2^7 - 2 = 126$ | $2^{24} - 2 = 16{,}777{,}214$ | 1/2 |
| B | 10 | 128 to 191 | /16 | $2^{14} = 16{,}384$ | $2^{16} - 2 = 65{,}534$ | 1/4 |
| C | 110 | 192 to 223 | /24 | $2^{21} = 2{,}097{,}152$ | $2^8 - 2 = 254$ | 1/8 |
| D | 1110 | 224 to 239 | None | Multicast | Multicast | 1/16 |
| E | 1111 | 240 to 255 | None | Experimental | Experimental | 1/16 |

- Class A suits very large networks, class B medium ones and class C small ones.
- Classes D and E have no net ID or host ID.
- Two host values are never given to a machine: **all 0s** names the network itself, and **all 1s** is the broadcast address of the network.

> **[Corrected]** The source gives the number of hosts in a class C network as $2^{24} - 2$ in one place. It is $2^8 - 2 = 254$.

## Special addresses

| Address | Meaning |
| --- | --- |
| `0.0.0.0` | Default network. Also "this host" before it has an address |
| `127.0.0.1` | **Loopback.** A host uses it to send messages to itself for testing |
| `255.255.255.255` | **Limited broadcast** to every host on the local network |
| Host part all 0s | The network itself |
| Host part all 1s | **Directed broadcast** to every host on that network |

First octets 0 and 127 are reserved, which is why class A runs from 1 to 126.

> **[Added]** For the class B address `150.10.20.30`, the network is `150.10.0.0` and the directed broadcast address is `150.10.255.255`.

## Default masks

A **mask** is a 32-bit number made of contiguous 1s followed by contiguous 0s. The 1s cover the network part.

| Class | Default mask | Slash form |
| --- | --- | --- |
| A | 255.0.0.0 | /8 |
| B | 255.255.0.0 | /16 |
| C | 255.255.255.0 | /24 |

Combining an address with its mask by bitwise AND gives the network address. Classful addressing always uses the default mask. Classless addressing allows any other.

## Key facts

- An IPv4 address has 32 bits.
- The first octet decides the class: A 1–126, B 128–191, C 192–223, D 224–239, E 240–255.
- A network with $h$ host bits has $2^h - 2$ usable host addresses.
- Class D is for multicast and class E is experimental.

## Commonly confused

- **Limited and directed broadcast:** `255.255.255.255` reaches only the local network. A directed broadcast names a particular network, such as `10.255.255.255`.
- **First octet 127:** It has the leading bit of class A, but it is reserved for loopback.

## Prerequisites

- [OSI Reference Model](../network-fundamentals/osi-model.md)
