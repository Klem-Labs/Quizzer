---
title: Firewalls
subject: cn
topic: network-security
source: CN notes.pdf
source_pages: [70]
printed_pages: ["8.71"]
status: in_review
---

# Firewalls

A **firewall** stands between an organization's private network and the Internet. All traffic must pass through this single **choke point**, and only authorized traffic is let through.

## Types

### Packet-filtering router

Applies rules to each packet and forwards or discards it. The rules use the interface and header information, such as IP addresses, port numbers and the protocol.

- **Advantage:** Simple and fast.
- **Weaknesses:** IP address spoofing, source routing attacks and tiny fragment attacks.

> **[Added]** In a tiny fragment attack, the attacker makes fragments so small that the TCP header is split, so that the filter cannot see the ports. A packet filter does not look at application data.

### Application-level gateway

Also called a **proxy server**. It has a proxy for each service. When a user asks for a service, the proxy checks the request, contacts the server and returns the result.

- **Advantage:** More secure than a packet filter, because it understands the application's messages.
- **Weakness:** Extra processing for every connection.

### Circuit-level gateway

Does not allow a direct end-to-end TCP connection. It sets up **two connections**, one with the inside host and one with the outside host, and relays segments between them **without examining their contents**. Security comes from deciding which connections to allow.

### Bastion host

A strongly protected computer that serves as the platform for an application-level or circuit-level gateway. Only essential services are installed on it. Users may have to authenticate themselves before using its proxies.

## Comparison

| | Packet filter | Circuit-level gateway | Application-level gateway |
| --- | --- | --- | --- |
| Works at | Network and transport layers | Session layer | Application layer |
| Examines | Headers | Connection set-up | Application messages |
| Speed | Fastest | Medium | Slowest |

> **[Added]** The layers and speeds in this table are not in the source. A **stateful** packet filter also remembers existing connections and can check whether a packet belongs to one of them.

## Key facts

- A firewall forces all traffic through one point.
- A packet filter looks at headers only.
- An application-level gateway checks the messages of each service.
- A circuit-level gateway relays two connections without reading the data.

## Commonly confused

- **Circuit-level and application-level gateways:** Both split the connection in two. Only the application-level gateway reads the contents.
- **Firewall and bastion host:** The bastion host is the machine. The gateway software on it does the filtering.

## Prerequisites

- [Network Security Basics](./security-basics.md)
- [TCP Services and Segment Format](../transport-layer/tcp-segment.md)
