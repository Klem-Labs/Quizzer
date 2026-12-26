---
title: Distance Vector Routing
subject: cn
topic: routing
source: CN notes.pdf
source_pages: [24]
printed_pages: ["8.25"]
status: in_review
---

# Distance Vector Routing

In **distance vector routing**, each router keeps a table (a vector) with the best known distance to every destination and the line to use to get there. Routers update their tables by exchanging them with their **neighbours**. The metric may be the number of hops, the delay or the queue length.

> **[Added]** This is the Bellman-Ford algorithm. For router $x$ with neighbours $v$,
>
> $$D_x(y) = \min_v \{\, c(x,v) + D_v(y) \,\}$$

## Example

Router J has four neighbours: A, I, H and K. It measures the delays to them as 8, 10, 12 and 6 ms. Each neighbour sends its own vector. These are the entries for some destinations:

| To | From A | From I | From H | From K |
| --- | --- | --- | --- | --- |
| B | 12 | 36 | 31 | 28 |
| C | 25 | 18 | 19 | 36 |
| D | 40 | 27 | 8 | 24 |
| G | 18 | 31 | 6 | 31 |
| L | 29 | 33 | 9 | 9 |

To find its route to G, J adds its delay to each neighbour to that neighbour's delay to G:

- Through A: $8 + 18 = 26$
- Through I: $10 + 31 = 41$
- Through H: $12 + 6 = 18$
- Through K: $6 + 31 = 37$

The least is 18, so J records a delay of 18 ms to G through H. The other destinations work the same way:

| To | New delay from J | Through |
| --- | --- | --- |
| B | 20 | A |
| C | 28 | I |
| D | 20 | H |
| G | 18 | H |
| L | 15 | K |

J's old table is not used in the calculation.

## Count-to-infinity problem

Distance vector routing reacts quickly to good news but slowly to bad news. When a link fails, neighbours may keep offering each other routes that depend on the failed link. The recorded distance then grows a little with each exchange.

> **[Added]** Suppose A–B–C are in a line with a cost of 1 per link. If link A–B fails, B hears from C that C can reach A in 2 hops, not knowing that C's route goes through B. B records 3, then C records 4, then B records 5, and so on.

### Remedies

- **Hop limit:** Treat a fixed distance as infinity. RIP uses 16.
- **Split horizon:** Do not advertise a route back to the neighbour it was learned from.
- **Route poisoning:** When a network goes down, advertise it at once with an infinite metric.
- **Poison reverse:** Advertise a route back to the neighbour it was learned from, but with an infinite metric.
- **Hold-down timer:** After hearing that a route is down, ignore other news about it for a while, so that old information dies out.

> **[Added]** Split horizon and poison reverse prevent loops between two routers. They do not prevent every loop of three or more routers.

## Key facts

- Each router shares its **whole table** with its **neighbours only**.
- The new distance is the least value of the cost to a neighbour plus that neighbour's distance.
- Bad news travels slowly. This is the count-to-infinity problem.

## Commonly confused

- **Split horizon and poison reverse:** Split horizon says nothing to the neighbour it learned the route from. Poison reverse tells it that the distance is infinite.
- **Distance vector and link state:** Distance vector sends everything it knows to its neighbours. Link state sends what it knows about its neighbours to everyone.

## Prerequisites

- [Routing Basics and Flooding](./routing-basics.md)
