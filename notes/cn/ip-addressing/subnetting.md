---
title: Subnetting
subject: cn
topic: ip-addressing
source: CN notes.pdf
source_pages: [53, 56]
printed_pages: ["8.54", "8.57"]
status: in_review
---

# Subnetting

Classful networks are often far larger than needed, which wastes addresses. **Subnetting** divides one network into smaller networks, called **subnets**, by borrowing bits from the host part.

With $s$ borrowed bits and $h$ host bits left:

- Number of subnets $= 2^s$
- Usable hosts per subnet $= 2^h - 2$

The first address of each subnet names the subnet, and the last is its broadcast address. Neither can be given to a host.

> **[Added]** Older rules also excluded the first and last subnets, giving $2^s - 2$. Modern practice uses all $2^s$. If a question follows the old rule, it says so or its options show it.

## Subnet masks

The subnet mask covers the network bits and the borrowed bits.

| Class C network bits | Mask | Borrowed bits | Subnets | Hosts per subnet |
| --- | --- | --- | --- | --- |
| 24 | 255.255.255.0 | 0 | 1 | 254 |
| 25 | 255.255.255.128 | 1 | 2 | 126 |
| 26 | 255.255.255.192 | 2 | 4 | 62 |
| 27 | 255.255.255.224 | 3 | 8 | 30 |
| 28 | 255.255.255.240 | 4 | 16 | 14 |
| 29 | 255.255.255.248 | 5 | 32 | 6 |
| 30 | 255.255.255.252 | 6 | 64 | 2 |

Classes A and B work the same way, starting from 8 and 16 network bits:

| Network | Mask | Borrowed bits | Subnets | Hosts per subnet |
| --- | --- | --- | --- | --- |
| Class A, /10 | 255.192.0.0 | 2 | 4 | 4,194,302 |
| Class A, /25 | 255.255.255.128 | 17 | 131,072 | 126 |
| Class B, /19 | 255.255.224.0 | 3 | 8 | 8,190 |
| Class B, /28 | 255.255.255.240 | 12 | 4,096 | 14 |

A subnet normally has at most 30 network bits, because a longer prefix leaves fewer than two usable hosts.

> **[Added]** RFC 3021 makes an exception: a /31 may be used on a point-to-point link between two routers.

## Finding the subnet of a host

> **[Added]** AND the address with the mask, or use the block size: subtract the interesting octet of the mask from 256.
>
> **Example:** For `198.250.144.23` with mask `255.255.255.240`, the block size is $256 - 240 = 16$. The multiples of 16 around 23 are 16 and 32. So the subnet is `198.250.144.16`, its broadcast address is `198.250.144.31`, and its hosts run from `.17` to `.30`.
>
> Binary ANDing check on the last octet:
>
> ```text
>   Host octet  23 :  00010111
>   Mask octet 240 :  11110000  (AND)
>   --------------------------
>   Subnet      16 :  00010000
> ```

## Two and three levels of hierarchy

Without subnetting, an address has two levels: network and host. The network part is the **prefix**, shared by all addresses in the network, and the host part is the **suffix**.

With subnetting there are three levels: network, subnet and host. The rest of the world still sees one network. Messages arrive at the organization's router, which sends them to the right subnet.

## Subnets of different sizes

**Example:** An organization has the block `19.18.50.0/26`, which holds 64 addresses. It needs sub-blocks of 32, 16 and 16 addresses.

- For 32 addresses, $2^{32-n_1} = 32$, so $n_1 = 27$.
- For 16 addresses, $2^{32-n} = 16$, so $n_2 = n_3 = 28$.

> **[Added]** Allocating the largest block first gives:
>
> | Sub-block | Range |
> | --- | --- |
> | `19.18.50.0/27` | .0 to .31 |
> | `19.18.50.32/28` | .32 to .47 |
> | `19.18.50.48/28` | .48 to .63 |
>
> Using masks of different lengths within one network is called **variable length subnet masking (VLSM)**.
>
> **Worked VLSM example:** Carve `192.168.10.0/24` (256 addresses) for subnets needing **100, 50, 25, and 2 usable hosts**, assigning largest first so every block stays aligned to a multiple of its size:
>
> | Subnet | Hosts needed | Host bits $h$ | Block size $2^h$ | Allocated CIDR | Usable host range | Broadcast | Unused usable |
> | --- | --- | --- | --- | --- | --- | --- | --- |
> | A | 100 | 7 ($2^7-2=126$) | 128 | `192.168.10.0/25` | `.1`–`.126` | `.127` | 26 |
> | B | 50 | 6 ($2^6-2=62$) | 64 | `192.168.10.128/26` | `.129`–`.190` | `.191` | 12 |
> | C | 25 | 5 ($2^5-2=30$) | 32 | `192.168.10.192/27` | `.193`–`.222` | `.223` | 5 |
> | D (link) | 2 | 2 ($2^2-2=2$) | 4 | `192.168.10.224/30` | `.225`–`.226` | `.227` | 0 |
>
> This uses $128 + 64 + 32 + 4 = 228$ addresses, leaving 28 addresses (`192.168.10.228`–`.255`) free for growth.

## Key facts

- Borrowing $s$ bits gives $2^s$ subnets.
- With $h$ host bits left, each subnet has $2^h - 2$ usable hosts.
- The block size is 256 minus the interesting octet of the mask.
- Subnetting is invisible outside the organization.

## Commonly confused

- **Addresses and hosts:** A /28 has 16 addresses but only 14 usable hosts.
- **Subnet address and broadcast address:** The subnet address has all host bits 0. The broadcast address has all host bits 1.

## Prerequisites

- [IPv4 Addresses and Classes](./classful-addressing.md)
