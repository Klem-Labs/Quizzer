---
title: Link State Routing
subject: cn
topic: routing
source: CN notes.pdf
source_pages: [24, 25]
printed_pages: ["8.25", "8.26"]
status: in_review
---

# Link State Routing

In **link state routing**, every router learns the whole topology and computes its own shortest paths. Each router must:

1. **Discover its neighbours** and learn their addresses.
2. **Measure the cost** to each of them.
3. **Build a packet** with this information.
4. **Send the packet** to all other routers.
5. **Compute the shortest path** to every other router.

## Steps

### Discovering neighbours

When a router starts, it sends a **HELLO** packet on each line. The router at the other end replies with its name, which must be unique.

### Measuring cost

The router sends an **ECHO** packet, which the other side must return at once. Half of the round-trip time is an estimate of the delay.

If load is included in the cost, traffic can swing back and forth between two equal paths. Splitting the load between them in fixed shares avoids this.

### Building link state packets

Each packet holds the sender's identity, a **sequence number**, an **age**, and the cost to each neighbour.

![Subnet of routers A to F with links AB 4, AE 5, BC 2, BF 6, CD 3, CE 1, DF 7 and EF 8](./assets/link-state-subnet.svg)

| A | B | C | D | E | F |
| --- | --- | --- | --- | --- | --- |
| B 4 | A 4 | B 2 | C 3 | A 5 | B 6 |
| E 5 | C 2 | D 3 | F 7 | C 1 | D 7 |
| | F 6 | E 1 | | F 8 | E 8 |

> **[Corrected]** The source's packet for B lists neighbours D and E instead of C and F. The table above agrees with the figure and with the other packets.

### Distributing the packets

Packets are distributed by **flooding**.

- The **sequence number** rises with each new packet. A router forwards new packets and discards duplicates and packets with older numbers.
- The **age** is reduced once per second. At 0, the information is discarded. This handles a router that crashes and starts again from sequence number 0, or a sequence number damaged in transit.

### Computing routes

With a full set of packets, a router knows the whole graph and runs **Dijkstra's algorithm** on it.

> **[Added]** For the subnet above, starting at A:
>
> | Destination | Cost | Path |
> | --- | --- | --- |
> | B | 4 | A–B |
> | E | 5 | A–E |
> | C | 6 | A–B–C (A–E–C also costs 6) |
> | D | 9 | A–B–C–D |
> | F | 10 | A–B–F |

**[Added]** **Step-by-step Dijkstra trace (4-node graph):** Find shortest paths from `A`:

```text
    2
A ----- B
 \     / \
  5   1   4
   \ /     \
    C ----- D
        2
```

| Step | Picked (settled) | Visited set | `dist[A]` | `dist[B]` | `dist[C]` | `dist[D]` | Key relaxation |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Init | — | $\emptyset$ | 0 | $\infty$ | $\infty$ | $\infty$ | Start at `A` |
| 1 | **A** (0) | {A} | 0 | 2 (via A) | 5 (via A) | $\infty$ | Discover `B`, `C` |
| 2 | **B** (2) | {A, B} | 0 | 2 (via A) | **3 (via B)** | 6 (via B) | `C` improves `5 → 3` |
| 3 | **C** (3) | {A, B, C} | 0 | 2 (via A) | 3 (via B) | **5 (via C)** | `D` improves `6 → 5` |
| 4 | **D** (5) | {A, B, C, D} | 0 | 2 (via A) | 3 (via B) | 5 (via C) | All nodes settled |

Final shortest path to `D`: `A → B → C → D` (cost **5**).

## Distance vector and link state compared

| | Distance vector | Link state |
| --- | --- | --- |
| Shares | Its whole table | The costs of its own links |
| Sends to | Neighbours only | All routers, by flooding |
| Knows | Distances, not the topology | The whole topology |
| Algorithm | Bellman-Ford | Dijkstra |
| Convergence | Slow; may count to infinity | Fast |
| Memory and processing | Less | More |
| Example | RIP | OSPF |

> **[Added]** The algorithm names, convergence, and memory rows are not in the source.

## Key facts

- Link state packets carry a sequence number and an age.
- Flooding distributes them, and Dijkstra's algorithm computes the routes.
- HELLO finds neighbours. ECHO measures delay.

## Commonly confused

- **Sequence number and age:** The sequence number tells new packets from old ones. The age removes information that is out of date.

## Prerequisites

- [Distance Vector Routing](./distance-vector-routing.md)
