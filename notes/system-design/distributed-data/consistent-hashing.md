---
title: Consistent Hashing
subject: system-design
topic: distributed-data
source: "System Design Interview (Alex Xu); Designing Data-Intensive Applications (Kleppmann)"
source_pages: ["SDI 88", "SDI 89", "SDI 90", "SDI 93", "SDI 95", "SDI 96", "SDI 97", "SDI 98", "SDI 99", "SDI 100", "SDI 101", "SDI 103", "DDIA 217", "DDIA 218", "DDIA 224"]
printed_pages: ["195", "196", "202"]
status: in_review
---

# Consistent Hashing

> **Interview focus:** Draw the ring, explain why `hash % N` fails, then why **virtual nodes** are needed. A very common 5-minute deep dive.

You have four cache servers. Which one holds `user:42`? The obvious answer is `hash(key) % 4`. It works perfectly, until the number of servers changes.

## The rehashing problem

One server dies and 4 becomes 3. Look at a few keys:

| `hash(key)` | `% 4` | `% 3` | Moved? |
| --- | --- | --- | --- |
| 12 | 0 | 0 | No |
| 13 | 1 | 1 | No |
| 14 | 2 | 2 | No |
| 15 | 3 | 0 | Yes (its server died) |
| 16 | 0 | 1 | **Yes** |
| 17 | 1 | 2 | **Yes** |
| 18 | 2 | 0 | **Yes** |

**[Added]** Over many keys, about **75%** move, although only 25% lived on the dead server. Going from 10 to 11 nodes moves about 91%. For a cache, that means a sudden storm of misses hitting the database.

We want this instead: when a server joins or leaves, move only about $k/n$ keys, its fair share.

## The ring

Picture a clock face. Instead of 12 hours it has $2^{32}$ or more positions, and the end joins the start.

1. Hash each **server** (by name or IP) to a position on the ring.
2. Hash each **key** to a position on the same ring.
3. Walk **clockwise** from the key. The first server you meet owns it.

![Keys belong to the next server clockwise, and when S4 joins only k3 changes owner](./assets/hash-ring.svg)

- **A server joins:** it takes only the keys between it and the previous server, going back anticlockwise. Everything else stays.
- **A server leaves:** its keys go to the next server clockwise. Everything else stays.

## The problem with one point per server

Random positions are not evenly spaced. With only a few servers, one may own half the ring and another almost nothing. And when a server dies, its **entire** load falls on **one** neighbour, which may then die too.

## Virtual nodes

Put each server on the ring **many times**: `S0#1`, `S0#2`, up to perhaps 200. Each point is a **virtual node**.

- **Balance:** many small arcs average out. In one experiment, the standard deviation was about 10% of the mean with 100 virtual nodes, and 5% with 200.
- **Smooth failure:** a dead server's arcs are scattered, so its load spreads over **all** the others.
- **Different machine sizes:** give a machine that is twice as big twice as many points.

The cost is a larger table to store. For 100 servers with 200 points each, that is 20,000 entries, which is tiny.

## Code

**[Added]** Keep the positions sorted and use binary search, so a lookup takes $O(\log V)$ for $V$ virtual nodes.

```python
import bisect, hashlib

def h(s):
    return int(hashlib.md5(s.encode()).hexdigest(), 16)

class Ring:
    def __init__(self, servers, vnodes=200):
        self.points = sorted((h(f"{s}#{i}"), s) for s in servers for i in range(vnodes))
        self.keys = [p for p, _ in self.points]

    def server_for(self, key):
        i = bisect.bisect(self.keys, h(key)) % len(self.points)  # wrap around
        return self.points[i][1]
```

The `% len(...)` is only there to go from the last point back to the first.

## Replicas on the ring

To keep 3 copies, continue clockwise and take the next 3 **different physical** servers. Skip virtual nodes of a server you already have, or all three copies could sit on one machine. Better still, choose servers in different zones.

## Where it is used

| System | Use |
| --- | --- |
| Amazon Dynamo, Apache Cassandra | Splitting data between nodes |
| Memcached clients | Choosing a cache server |
| Akamai CDN | Choosing an edge cache |
| Discord | Routing chat servers |
| Google Maglev | Load balancing (a related method) |

> **Two honest caveats.** DDIA points out that the original random-boundary scheme does not suit databases very well, and many use a fixed number of partitions instead ([Sharding and Partitioning](./sharding-and-partitioning.md)). **[Added]** Redis Cluster is a good example: it has 16,384 fixed **hash slots** that are assigned to nodes.

Also, SDI says it helps with the celebrity problem. It spreads many keys more evenly, but it **cannot split a single hot key**. **[Corrected]** That needs key splitting or local caching.

## Key facts

- `hash(key) % N` remaps almost all keys when N changes.
- Consistent hashing moves only about $k/n$ of the keys when a server joins or leaves.
- A key belongs to the first server found clockwise on the ring.
- Virtual nodes even out the load and spread a failed server's keys over all the others.
- A bigger server can be given more virtual nodes.
- Replicas go to the next distinct physical servers on the ring.
- Consistent hashing does not fix a single hot key.

## Commonly confused

- **Consistent hashing vs consistency:** The name refers to keys staying on the same server. It has nothing to do with ACID or replica consistency.
- **Virtual node vs virtual machine:** A virtual node is only a point on the ring. It runs nothing.
- **Hash ring vs hash slots:** A ring uses scattered positions. Hash slots are a fixed number of partitions assigned to nodes.

## Prerequisites

- [Sharding and Partitioning](./sharding-and-partitioning.md)
- [Hashing](../../dbms/file-organization/hashing.md)
