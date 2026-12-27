---
title: Classless Addressing (CIDR)
subject: cn
topic: ip-addressing
source: CN notes.pdf
source_pages: [54, 55, 56]
printed_pages: ["8.55", "8.56", "8.57"]
status: in_review
---

# Classless Addressing (CIDR)

Classes fit real organizations badly. A class A network is too big for almost everyone, a class C network is often too small, and more than half of all class B networks had fewer than 50 hosts. **Classless Inter-Domain Routing (CIDR)** drops the classes and grants addresses in blocks of variable size.

In CIDR notation, `x.y.z.w/n` names a block by any one of its addresses and the number of prefix bits, $n$, which can be from 0 to 32.

## Rules for a block

1. The addresses must be **contiguous**.
2. The number of addresses must be a **power of 2**.
3. The first address must be **divisible by the number of addresses**.

## First address, last address and size

- **First address:** Set the rightmost $32 - n$ bits to 0. This equals the address AND the mask.
- **Last address:** Set the rightmost $32 - n$ bits to 1. This equals the address OR the complement of the mask.
- **Number of addresses:** $2^{32-n}$.

**Example:** One address of a block is `209.17.38.40/28`.

The last octet, 40, is `00101000`. The rightmost 4 bits are the host part.

- First address: `00100000` = 32, so `209.17.38.32`
- Last address: `00101111` = 47, so `209.17.38.47`
- Size: $2^{32-28} = 16$ addresses

## Forwarding and longest prefix match

Each routing table entry holds a network address, a mask and an outgoing line. For each packet, the router ANDs the destination address with the mask of each entry and compares the result with that entry's network address.

If several entries match, the router uses the one with the **longest mask**. If both a /20 and a /24 entry match, the /24 is used, because it is more specific.

**Example:** Three universities are given these blocks:

| University | First address | Last address | Size | Written as |
| --- | --- | --- | --- | --- |
| 1 | 184.26.0.0 | 184.26.7.255 | 2048 | 184.26.0.0/21 |
| 3 | 184.26.8.0 | 184.26.11.255 | 1024 | 184.26.8.0/22 |
| Available | 184.26.12.0 | 184.26.15.255 | 1024 | 184.26.12.0/22 |
| 2 | 184.26.16.0 | 184.26.31.255 | 4096 | 184.26.16.0/20 |

University 2 cannot start at `184.26.8.0`, because a block of 4096 addresses must begin on a multiple of 4096.

A packet arrives for `184.26.17.4`:

| Entry | Destination AND mask | Match? |
| --- | --- | --- |
| University 1, /21 | 184.26.16.0 | No, the entry is 184.26.0.0 |
| University 2, /20 | 184.26.16.0 | **Yes** |
| University 3, /22 | 184.26.16.0 | No, the entry is 184.26.8.0 |

The packet goes to University 2.

> **[Corrected]** The source says that the packet does not match University 2 and is sent to University 3. Its own working gives 184.26.16.0, which is University 2's network address.

> **[Added]** CIDR also allows **route aggregation** (supernetting). The four networks `192.168.0.0/24` to `192.168.3.0/24` can be advertised as the single route `192.168.0.0/22`. This keeps routing tables small.

**[Added]** Binary-prefix breakdown for that supernet:

```text
192.168.0.0/24  ->  192.168.000000|00.00000000
192.168.1.0/24  ->  192.168.000000|01.00000000
192.168.2.0/24  ->  192.168.000000|10.00000000
192.168.3.0/24  ->  192.168.000000|11.00000000
                    |<-- 22 bits ->|
Aggregate:          192.168.0.0/22  (4 x 256 = 1024 addresses)
```

The starting address must be divisible by the combined block size: `192.168.1.0/24` to `192.168.4.0/24` cannot collapse into one `/22` because `192.168.4.0` starts with `00000100`, breaking the 22-bit prefix.

## Key facts

- A /n block has $2^{32-n}$ addresses.
- The first address must be a multiple of the block size.
- Routers choose the matching entry with the longest prefix.

## Commonly confused

- **Subnetting and supernetting:** Subnetting lengthens the prefix to split a block. Supernetting shortens it to join blocks.
- **Longest and shortest match:** A larger $n$ means a smaller, more specific block, and it wins.

## Prerequisites

- [Subnetting](./subnetting.md)
