---
title: Back-of-the-Envelope Estimation
subject: system-design
topic: system-design-foundations
source: "System Design Interview (Alex Xu)"
source_pages: [43, 44, 45, 46, 47, 48, 49]
printed_pages: []
status: in_review
---

# Back-of-the-Envelope Estimation

> **Interview focus:** Getting within a factor of 10, quickly and out loud, and then **using** the number: "3,500 writes a second means one primary is enough". The steps matter more than the answer.

You do not weigh every brick to know whether a truck can carry a wall. Estimation is that kind of check. It tells you early whether you need one machine or a thousand.

## Numbers to know by heart

### Sizes

| Power of 2 | About | Name |
| --- | --- | --- |
| $2^{10}$ | 1 thousand | KB |
| $2^{20}$ | 1 million | MB |
| $2^{30}$ | 1 billion | GB |
| $2^{40}$ | 1 trillion | TB |
| $2^{50}$ | 1 quadrillion | PB |

**[Added]** Handy item sizes: an ASCII character is 1 byte, a 64-bit ID is 8 bytes, a UUID is 16 bytes, a small JSON record is about 1 KB, a compressed photo is 200 KB to 2 MB.

### Latency

| Operation | 2010 figure | Around 2020 |
| --- | --- | --- |
| L1 cache reference | 0.5 ns | 1 ns |
| Main memory reference | 100 ns | 100 ns |
| Read 1 MB from memory | 250 µs | 3 µs |
| SSD random read | not listed | 16 µs |
| Round trip inside a data center | 500 µs | 500 µs |
| Disk seek | 10 ms | 2 ms |
| Read 1 MB from disk | 30 ms | 0.8 ms |
| California to Netherlands and back | 150 ms | 150 ms |

Do not memorise all of it. Remember the lessons:

- Memory is far faster than disk, so **cache** and avoid disk seeks.
- Hardware got faster, but the **speed of light did not**. Cross-continent trips still cost about 150 ms, so move data near users.
- Compression is cheap compared with sending bytes over the internet.

### Time

**[Added]** A day has 86,400 seconds. Round it to $10^5$. Then:

$$1 \text{ million requests/day} \approx 12 \text{ per second}$$

So 100 million a day is about 1,200 QPS, and 1 billion a day is about 12,000 QPS.

## The four-step recipe

1. **Users:** monthly users × share active daily = DAU.
2. **Traffic:** DAU × actions per day ÷ 86,400 = average QPS. Peak is about 2× the average.
3. **Storage:** items per day × size × days kept × copies.
4. **Bandwidth:** QPS × response size.

## Worked example: a Twitter-like service

These are practice numbers, not real Twitter data. Assume 300 million monthly users, 50% active daily, 2 posts per user per day, 10% of posts with 1 MB of media, kept for 5 years.

**Traffic**

$$\text{DAU} = 300\text{M} \times 0.5 = 150\text{M}$$

$$\text{Write QPS} = \frac{150\text{M} \times 2}{86{,}400} \approx 3{,}500 \qquad \text{Peak} \approx 7{,}000$$

**Media storage**

$$150\text{M} \times 2 \times 10\% \times 1\text{ MB} = 30\text{ TB/day}$$

$$30\text{ TB} \times 365 \times 5 \approx 55\text{ PB}$$

**[Added]** **Going further**

- **Reads:** at 100 reads per write, $3{,}500 \times 100 = 350{,}000$ read QPS. That number shouts "cache and replicas".
- **Text storage:** 300 million posts × 300 bytes ≈ 90 GB a day. Tiny next to media, so the two belong in different stores.
- **Media egress:** if 1 in 100 reads loads a 1 MB photo, that is 3,500 × 1 MB = 3.5 GB/s ≈ 28 Gbps. Use a [CDN](../networking-and-traffic/cdn.md).
- **With 3 copies,** 55 PB becomes 165 PB. Always say whether replication is included.

## What the numbers decide

**[Added]** Rough capacities of one decent machine. Real values depend heavily on the workload:

| Component | Comfortable order of magnitude |
| --- | --- |
| Web server, light work | 1,000s of requests/s |
| Relational database, indexed queries | 1,000s to 10,000s of queries/s |
| In-memory cache | 100,000 operations/s |
| Open idle WebSocket connections | 100,000s |

**Cache size:** a common guess is that 20% of the data gets 80% of the reads. If a day's reads touch 1 TB, cache about 200 GB.

**Server count:** peak QPS ÷ QPS per server, then add about 30% spare. For 7,000 QPS at 1,000 each: 7 servers, so run 10.

## Tips

- **Round hard.** $99{,}987 / 9.1$ is $100{,}000 / 10$.
- **Write your assumptions down** so that both of you can see and adjust them.
- **Label units.** "5" could be KB or MB. Also keep bits and bytes apart: 1 byte = 8 bits.
- **Stop when the decision is clear.** If it fits on one machine, say so and move on.

## Key facts

- A day is 86,400 seconds, about $10^5$. One million requests a day is about 12 QPS.
- Peak QPS is usually taken as about twice the average.
- Memory access takes about 100 ns, a data center round trip 0.5 ms, a cross-continent round trip 150 ms.
- Storage = items per day × size × retention × copies.
- Each step of $2^{10}$ is roughly a factor of 1,000: KB, MB, GB, TB, PB.
- Write down assumptions and label every unit.

## Commonly confused

- **MB/s vs Mbps:** Storage is counted in bytes, networks in bits. 100 MB/s is 800 Mbps.
- **MAU vs DAU:** QPS comes from daily active users, not monthly ones.
- **Average vs peak QPS:** Store data for the average. Size servers for the peak.

## Prerequisites

- [Reliability, Scalability and Maintainability](./reliability-scalability-maintainability.md)
