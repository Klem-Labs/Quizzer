---
title: Network Types and Topologies
subject: cn
topic: network-fundamentals
source: CN notes.pdf
source_pages: [2, 3, 4]
printed_pages: ["8.3", "8.4", "8.5"]
status: in_review
---

# Network Types and Topologies

A **computer network** is a collection of computers and devices connected by communication channels so that they can exchange data and share resources such as files, printers and programs. The medium may be wired or wireless.

## LAN, MAN and WAN

| Network | Area covered | Typical features |
| --- | --- | --- |
| **LAN** (Local Area Network) | A lab, school or building | High speed, usually owned by one organization. Ethernet is the most common type |
| **MAN** (Metropolitan Area Network) | A city or large campus | Joins several LANs over a high-capacity backbone, often optical fibre, and links them to WANs |
| **WAN** (Wide Area Network) | A country or the world | A geographically dispersed collection of LANs, usually under distributed ownership. The Internet is the largest WAN |

A LAN is characterised by its size, its topology and its transmission technology. In a typical LAN, a **file server** stores shared software and data, and the computers attached to it are called **workstations**.

A **router** connects a LAN to a WAN and holds an address on each side. A home network, for example, uses private addresses on the LAN and one address from the Internet Service Provider on the WAN side.

## LAN topologies

A **topology** is the arrangement of links between the devices of a network.

![Star, bus, ring and mesh topologies, each drawn with its stations and links](./assets/topologies.svg)

### Star

Each device has a dedicated point-to-point link to a central controller called a **hub**. A device sends its data to the hub, which relays it.

- **Advantages:** One failed link affects only that device. Each device needs only one link and one port. The hub can detect and bypass bad links.
- **Disadvantages:** If the hub fails, the whole network fails. It needs more cable than a bus.

### Bus

A bus is **multipoint**. One long cable acts as a backbone, and devices connect to it through drop lines and taps. Signals travel in both directions, and access is controlled by CSMA/CD.

- **Advantages:** Easy to install and needs less cable than a mesh or star.
- **Disadvantages:** Adding devices is difficult. A break in the cable stops all transmission, and the damaged point reflects signals back as noise.

### Ring

Each device has a point-to-point link with only the two devices on either side of it. Every device contains a **repeater**, which regenerates a signal meant for another device and passes it on.

- **Advantages:** Easy to install and reconfigure, and faults are easy to isolate.
- **Disadvantages:** A break in the ring can disable the entire network.

### Mesh

Every device is connected to every other device. A full mesh of $n$ devices needs

$$\frac{n(n-1)}{2}$$

duplex links, and each device needs $n-1$ ports.

> **[Added]** For example, 6 devices need $6 \times 5 / 2 = 15$ duplex links and 5 ports each.

- **Advantages:** Dedicated links carry only their own traffic, so there is no contention. The network survives the loss of a link. Only the intended recipient sees a message, and faults are easy to locate.
- **Disadvantages:** Cabling is bulky and expensive, and installation is difficult.

### Tree and hybrid

A **tree** combines the star and bus topologies. It is easy to expand, but maintenance becomes harder as nodes are added.

A **hybrid** network uses more than one topology. New stations can be added without disturbing the original design, but the design is complex and the connecting hardware is costly.

## Key facts

- A full mesh of $n$ devices needs $n(n-1)/2$ duplex links and $n-1$ ports per device.
- In a star, the hub is the single point of failure. In a bus, it is the backbone cable.
- Each device in a ring regenerates signals through a repeater.
- A bus is multipoint. Star, ring and mesh use point-to-point links.

## Commonly confused

- **LAN and WAN:** They differ in area, ownership and technology. A WAN joins LANs through routers.
- **Links and ports in a mesh:** Links are counted once for the whole network, $n(n-1)/2$. Ports are counted per device, $n-1$.

## Prerequisites

- None.
