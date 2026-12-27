---
title: Private Addresses and NAT
subject: cn
topic: ip-addressing
source: CN notes.pdf
source_pages: [53, 56]
printed_pages: ["8.54", "8.57"]
status: in_review
---

# Private Addresses and NAT

## Private addresses

Three ranges are reserved for use inside private networks. Any organization may use them without permission. They are unique inside the organization but not globally.

| Range | CIDR block | Number of addresses | In class terms |
| --- | --- | --- | --- |
| 10.0.0.0 to 10.255.255.255 | 10.0.0.0/8 | $2^{24}$ | 1 class A network |
| 172.16.0.0 to 172.31.255.255 | 172.16.0.0/12 | $2^{20}$ | 16 class B networks |
| 192.168.0.0 to 192.168.255.255 | 192.168.0.0/16 | $2^{16}$ | 256 class C networks |

Routers on the public Internet do not forward packets addressed to these ranges.

## Network Address Translation (NAT)

**NAT** lets a network use a large set of private addresses inside and one, or a few, public addresses outside. This saves public addresses.

> **[Added]** When a packet leaves, the NAT router replaces its private source address with the public address and records the change in a table. When the reply arrives, the router uses the table to restore the private destination address. If many hosts share one public address, the router also translates **port numbers** to tell their connections apart. This is called **port address translation (PAT)**.
>
> Because it changes addresses, NAT breaks the rule that the source and destination addresses stay the same from end to end.

**[Added]** **Worked NAT/PAT translation table:** Two private hosts use the same ephemeral source port (`50000`) to reach the same HTTPS server (`93.184.216.34:443`). The NAT router owns public IP `203.0.113.5` and assigns distinct external ports so replies can be demultiplexed back to the right host:

| Direction | Private (inside) socket | Translated public (outside) socket | Remote server socket |
| --- | --- | --- | --- |
| Outbound (Host A) | `192.168.1.10:50000` | `203.0.113.5:40001` | `93.184.216.34:443` |
| Outbound (Host B) | `192.168.1.11:50000` | `203.0.113.5:40002` | `93.184.216.34:443` |
| Inbound reply → A | `192.168.1.10:50000` ← restored | `203.0.113.5:40001` ← matched | `93.184.216.34:443` |
| Inbound reply → B | `192.168.1.11:50000` ← restored | `203.0.113.5:40002` ← matched | `93.184.216.34:443` |

## Key facts

- The private ranges are 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16.
- NAT lets many private hosts share few public addresses.
- Different organizations may use the same private addresses.

## Commonly confused

- **172.16 to 172.31:** Only these 16 networks are private. `172.32.0.1` is a public address.
- **Private and loopback addresses:** A private address reaches other hosts in the organization. A loopback address never leaves the host.

## Prerequisites

- [IPv4 Addresses and Classes](./classful-addressing.md)
- [Classless Addressing (CIDR)](./cidr.md)
