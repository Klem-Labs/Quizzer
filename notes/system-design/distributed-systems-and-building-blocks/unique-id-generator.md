---
title: Unique ID Generator
subject: system-design
topic: distributed-systems-and-building-blocks
source: "System Design Interview (Alex Xu); Designing Data-Intensive Applications (Kleppmann)"
source_pages: ["SDI 133", "SDI 134", "SDI 135", "SDI 136", "SDI 137", "SDI 138", "SDI 139", "SDI 140", "SDI 141", "DDIA 303", "DDIA 304", "DDIA 305", "DDIA 306", "DDIA 307", "DDIA 308"]
printed_pages: ["281", "282", "283", "284", "285", "286"]
status: in_review
---

# Unique ID Generator

> **Interview focus:** Draw the **Snowflake** layout and do its arithmetic. Then: what if the clock goes backwards? This is asked alone, and inside almost every other design.

One ticket machine in a shop hands out 1, 2, 3 without trouble. Now imagine a thousand shops that must never print the same number, without phoning each other. That is the problem.

## Requirements

Ask first. Typical answers: unique, **numeric**, fits in **64 bits**, roughly **sorted by time**, and 10,000 IDs per second.

Why does order matter? You can sort by "newest" without another column, and new rows go to the **end** of the [B-tree](../../dbms/indexing/b-trees-and-b-plus-trees.md), which keeps inserts fast.

## The options

| | How | Good | Bad |
| --- | --- | --- | --- |
| **Auto-increment** | One database counts | Simple, short, sorted | One machine, one point of failure |
| **Multi-master, step k** | Server 1: 1, 3, 5. Server 2: 2, 4, 6 | No talking between servers | Not in time order, hard to add a server |
| **UUID v4** | 122 random bits | No coordination at all | 128 bits, not sorted, bad for B-tree inserts |
| **UUID v7** **[Added]** | 48 bits of time, then random | Sorted by time, no machine ID needed | Still 128 bits |
| **Ticket server** | One central counter service | Numeric, easy | Single point of failure |
| **Ranges** **[Added]** | Each server takes a block of 1,000 numbers | Few calls to the centre, short IDs | Gaps, only roughly sorted |
| **Snowflake** | Time + machine + counter | 64 bits, sorted, fast | Depends on the clock |

## Snowflake

![A 64-bit ID made of a sign bit, 41 bits of time, 5 bits of data center, 5 bits of machine and 12 bits of sequence](./assets/snowflake.svg)

| Part | Bits | Gives you |
| --- | --- | --- |
| Sign | 1 | Always 0, so the number is positive |
| Timestamp | 41 | $2^{41}$ ms ≈ **69 years** from your own starting date |
| Data center | 5 | 32 |
| Machine | 5 | 32 in each, so 1,024 in total |
| Sequence | 12 | **4,096 per millisecond** for each machine |

That is about 4 million IDs per second **per machine**, far above our 10,000. Each machine works alone. The sequence starts again at 0 every millisecond.

Use a **custom epoch** such as 1 January 2026. Starting from 1970 would waste 56 of your 69 years.

**[Added]**

```python
import threading, time

EPOCH = 1767225600000  # 2026-01-01 UTC in ms

class Snowflake:
    def __init__(self, datacenter, machine):
        self.node = (datacenter << 5) | machine
        self.last, self.seq, self.lock = -1, 0, threading.Lock()

    def next_id(self):
        with self.lock:
            now = time.time_ns() // 1_000_000
            if now < self.last:
                raise RuntimeError("clock moved backwards")
            if now == self.last:
                self.seq = (self.seq + 1) & 0xFFF
                if self.seq == 0:                 # 4,096 used up: wait for the next ms
                    while now <= self.last:
                        now = time.time_ns() // 1_000_000
            else:
                self.seq = 0
            self.last = now
            return ((now - EPOCH) << 22) | (self.node << 12) | self.seq
```

The shift by 22 is 5 + 5 + 12.

## What can go wrong

**The clock goes back.** NTP corrects a fast clock, and the same millisecond happens **twice**, so IDs could repeat. See [Clocks, Pauses and Partial Failures](./clocks-pauses-and-partial-failures.md). **[Added]** For a few milliseconds, wait. For more, refuse and raise an alarm. Set NTP to slow the clock down gently instead of jumping.

**Two machines get the same ID.** Then duplicates are certain. Hand out machine IDs from ZooKeeper or etcd, or from the Pod's number, not from a hand-edited file.

**The order is only approximate.** Two machines' clocks differ by some milliseconds. So an ID made later on another machine can be **smaller**. Fine for a feed. Not enough to prove which came first.

**JavaScript loses digits.** **[Added]** Its numbers are exact only up to $2^{53}$. Send the ID as a **string** in JSON.

**IDs reveal things.** **[Added]** A Snowflake ID shows when it was made, and auto-increment shows how many orders you have. Use a random public ID where that matters. And an ID that is hard to guess is **not** a permission check.

## Adjusting the bits

Few machines and a long life? Move bits from the sequence to the timestamp. Many machines? Take some from the sequence. Explaining this trade shows that you understand the design and did not just memorize it.

## Which one?

- One database: **auto-increment** (`bigint`).
- Several services and no wish to manage machine IDs: **UUID v7**.
- Very high volume, compact and sorted: **Snowflake**.
- Short codes for people, as in a [Design a URL Shortener](../case-studies-core-services/url-shortener.md): ranges or Snowflake, then Base62.

## Key facts

- Snowflake IDs have 1 sign bit, 41 timestamp bits, 10 machine bits and 12 sequence bits.
- 41 bits of milliseconds last about 69 years.
- 12 sequence bits allow 4,096 IDs per millisecond per machine.
- Snowflake needs no coordination per ID, but each machine needs a unique machine ID.
- If the clock moves backwards, the generator must wait or refuse.
- UUID v4 is random and not sorted. UUID v7 begins with a timestamp.
- Snowflake order across machines is only approximate.

## Commonly confused

- **UUID v4 vs v7:** v4 is completely random. v7 starts with the time, so it sorts well in an index.
- **Unique vs unguessable:** Snowflake IDs are unique but easy to guess. Security needs random values and permission checks.
- **Sorted by time vs strictly increasing:** IDs from many machines follow time roughly. They do not increase strictly across machines.
- **Ticket server vs range allocation:** A ticket server is asked for each ID. Range allocation is asked once for a whole block.

## Prerequisites

- [Clocks, Pauses and Partial Failures](./clocks-pauses-and-partial-failures.md)
- [Sharding and Partitioning](../distributed-data/sharding-and-partitioning.md)
- [Keys](../../dbms/relational-model/keys.md)
