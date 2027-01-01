---
title: Cache Invalidation and Failure Modes
subject: system-design
topic: caching
source: "System Design Interview (Alex Xu)"
source_pages: [20, 21, 22]
printed_pages: []
status: in_review
---

# Cache Invalidation and Failure Modes

> **Interview focus:** "Your most popular key just expired. What happens?" Interviewers love stampedes, penetration, avalanches and hot keys, because these take real sites down.

Adding a cache is easy. Keeping it **correct**, and surviving the moment it stops helping, is the hard part.

## Keeping it fresh

| Method | Staleness | Cost |
| --- | --- | --- |
| **TTL only** | Up to the TTL | None. Simple and self-healing |
| **Delete on write** | Usually none | Every write path must remember to do it |
| **Event-driven** **[Added]** | Short delay | The database's change stream deletes keys ([CDC](../queues-and-stream-processing/stream-processing-and-cdc.md)) |
| **Versioned keys** **[Added]** | None | `user:7:v13`. Old versions just fade away |

Use delete-on-write **and** a TTL. The TTL is your safety net for the delete that failed.

Too short a TTL reloads the database all the time. Too long a TTL serves old data. Ask the product question: "how wrong may this be, for how long?"

### The race that leaves old data behind

**[Added]** Even delete-on-write has a gap:

| Time | Reader | Writer |
| --- | --- | --- |
| 1 | Cache miss, reads **old** value from the DB | |
| 2 | | Writes the **new** value to the DB |
| 3 | | Deletes the cache key |
| 4 | Stores the **old** value in the cache | |

The cache is now stale until the TTL ends. It is rare, because the reader must be slower than the whole write. Fixes: a short TTL, a second delete a moment later, or a **lease** (the cache accepts a fill only if no delete happened since the miss), as in Facebook's Memcache design.

## Eviction

When memory is full, something must go. This is **eviction**. It is different from **expiry**, where an entry's time is up.

| Policy | Throws out | Good when | Fooled by |
| --- | --- | --- | --- |
| **LRU** | The least recently used | Recent items are likely to be used again. The usual default | One big scan pushes out the useful items |
| **LFU** | The least often used | Popularity is stable | Yesterday's star stays too long |
| **FIFO** | The oldest | Simplicity matters | Old but popular items |

**[Added]** LRU is a favourite coding question: a hash map plus a doubly linked list gives $O(1)$ get and put. The OS uses the same ideas in [Page Replacement Algorithms](../../os/virtual-memory/page-replacement.md).

## Four ways a cache hurts you

**[Added]**

| Problem | What happens | Main fixes |
| --- | --- | --- |
| **Stampede** (thundering herd) | One hot key expires and thousands of requests hit the DB together | Single-flight lock, early refresh, serve stale |
| **Penetration** | Requests for keys that exist **nowhere**, so every one reaches the DB | Cache "not found", Bloom filter, input validation |
| **Avalanche** | Many keys expire together, or the cache cluster dies | Random TTLs, replicas, circuit breaker |
| **Hot key** | One key is so popular that its single cache node melts | Local copies, several copies of the key |

### Stampede

A product page is read 20,000 times a second. The key expires, and the query takes 200 ms. In that time about **4,000 identical queries** hit the database.

- **Single-flight:** the first request takes a short lock and recomputes. The others wait, or get the old value.
- **Stale-while-revalidate:** keep the value a little past its TTL. Serve the old one and refresh in the background.
- **Early refresh:** each reader has a small random chance of refreshing before expiry, and the chance grows as the expiry gets near.

### Penetration

Someone requests `/users/-1`, `/users/-2` and so on. Nothing is cached, because nothing exists.

- **Cache the miss** for a short time, for example 30 seconds.
- **Put a Bloom filter in front** holding all valid IDs.

A **Bloom filter** is a bit array with several hash functions. It answers "definitely not here" or "**maybe** here". It can give false positives but never false negatives. With about 10 bits per item, false positives are near 1%: 100 million IDs need about 1 Gbit, or **125 MB**. A normal Bloom filter cannot delete items.

### Avalanche

You load 1 million keys at midnight with a 1-hour TTL. At 1 a.m. they all expire at once.

- **Add jitter:** `ttl = 3600 + random(0, 600)`.
- **Run replicas** of the cache, and keep some spare capacity.
- **Protect the database** with a request limit or circuit breaker. Slow answers for some are better than a dead database for all (see [Resilience and Fault Tolerance](../monitoring-and-resilience/resilience-and-fault-tolerance.md)).
- **Warm up** a new cache before giving it traffic.

### Hot key

A celebrity posts, and a single key gets 500,000 reads a second. Adding cache nodes does not help, because one key lives on one node.

- Keep a copy in each app server's **local cache** for a second or two.
- Store copies as `post:99#1` to `post:99#10`, and read a random one.

## Is the cache a single point of failure?

Run several cache servers, ideally in different data centers, and give them more memory than you need today. Then test the bad day: if the cache empties, does the site slow down or fall over?

## Key facts

- Combine delete-on-write with a TTL. The TTL repairs missed deletes.
- LRU evicts the least recently used item. LFU evicts the least frequently used.
- A stampede is many requests recomputing one expired key. Single-flight locking stops it.
- Cache penetration is repeated lookups of keys that do not exist. Cache the miss or use a Bloom filter.
- A cache avalanche is many keys expiring together. Random TTL jitter prevents it.
- A Bloom filter can give false positives but never false negatives.
- A hot key overloads one node, so copy it locally or under several names.

## Commonly confused

- **Eviction vs expiration:** Eviction removes entries because memory is full. Expiration removes them because their TTL has passed.
- **Stampede vs avalanche:** A stampede is about one hot key. An avalanche is about many keys, or the whole cache, failing at once.
- **Penetration vs stampede:** In penetration the data does not exist anywhere. In a stampede it exists, but its cached copy has just expired.
- **LRU vs LFU:** LRU looks at how recently an item was used. LFU looks at how often.

## Prerequisites

- [Caching Fundamentals and Strategies](./caching-fundamentals-and-strategies.md)
- [Page Replacement Algorithms](../../os/virtual-memory/page-replacement.md)
