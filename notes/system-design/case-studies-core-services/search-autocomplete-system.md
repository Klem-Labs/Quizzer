---
title: Design a Search Autocomplete System
subject: system-design
topic: case-studies-core-services
source: "System Design Interview (Alex Xu)"
source_pages: [234, 235, 236, 237, 238, 239, 240, 241, 242, 243, 244, 245, 246, 247, 248, 249, 250, 251]
printed_pages: []
status: in_review
---

# Design a Search Autocomplete System

> **Interview focus:** Split it into a slow **offline** part that builds suggestions and a fast **online** part that serves them. The trie itself is explained in [Autocomplete and Prefix Search](../search/autocomplete-and-prefix-search.md). Here is the system around it.

## Problem & Requirements

While someone types, show the 5 most popular searches that start with those letters. Also asked as "design top K searches".

**Functional**

- Match only the **beginning** of the query.
- 5 suggestions, ranked by how often people searched for them.
- English, lowercase letters. No spelling correction.

**Non-functional**

- **Fast:** within about **100 ms**, or the list stutters behind the typing.
- Scalable and highly available.
- Suggestions may be some days old. **Confirm this**, as it shapes the whole design.

## Back-of-the-Envelope Estimates

| Quantity | Calculation | Result |
| --- | --- | --- |
| Searches per day | 10 million users × 10 | 100 million |
| Requests per search | One per letter, about 20 letters | 20 |
| Requests per second | 100 million × 20 ÷ 86,400 | ≈ **24,000**, peak 48,000 |
| New data per day | 100 million × 20 bytes × 20% new | 0.4 GB |

Reading is heavy and the data is tiny. That calls for **everything in memory**, prepared in advance.

## High-Level Architecture

![The offline part turns search logs into a trie, and the online part answers from a trie cache in memory](./assets/search-autocomplete.svg)

**Offline (data gathering)**

1. Every search is appended to a **log**. Nothing else happens at that moment.
2. An **aggregator** counts the searches, for example per week.
3. A **builder** makes the trie, with the top 5 in every node.
4. The result is saved in the **Trie DB** and loaded into the cache.

**Online (query)**

1. The browser looks in its own cache.
2. The API asks the **trie cache** for the prefix.
3. A **filter** removes blocked suggestions, and the 5 results go back.

## Deep Dives & Bottlenecks

### Why not count live?

The simple version updates a table with each search and sorts it for each letter. It fails twice: billions of writes, and a sort over a huge range for the prefix "a". And it is pointless, because the top 5 for "a" are the same today as yesterday.

### How to store the trie

| | Document store | Key-value store |
| --- | --- | --- |
| Save | The whole trie as one file | One entry per prefix |
| Lookup | Load into memory, then walk | One `GET` |
| Good for | Small tries, snapshots | Large ones, easy to shard |

With a key-value store, the key `sys` holds `["system design", "system32", ...]`. One lookup for each request.

### Swapping in a new version

**[Added]** Do not change the live data. Write the new set under a version, `v42:sys`, check it (is it far smaller than yesterday's?), and then change one pointer from v41 to v42. Going back is one change as well. Warm the cache **before** the switch, or 48,000 requests per second hit the database.

### Splitting over servers

By first letter: a to m, n to z. But far more words start with "s" than with "x". Use the **past distribution** instead: "s" may get its own server, while "u" to "z" share one. A small **shard map** remembers which prefix lives where. **[Added]** Or hash the prefix: perfectly even, and fine here, because each request needs only one key.

### Cutting the traffic

The cheapest request is the one that is not sent.

- **Debounce:** ask only after about 100 ms without typing. **[Added]** 20 requests become perhaps 5.
- **Browser cache** for an hour: `Cache-Control: private, max-age=3600`.
- **[Added]** **Edge cache:** "a", "th" and "how" are the same for everyone.
- **[Added]** Start only at the second letter.

### Removing bad suggestions

A filter sits **in front of** the cache, so a harmful suggestion vanishes at once. The offline job then removes it from the source, and the next build is clean.

**[Added]** **Privacy:** a query that only one person ever typed may be a name or a phone number. Suggest only what at least some number of **different** people have searched for. It also makes the list harder to manipulate.

### Trending topics

An election result cannot wait a week. Count recent searches with a [stream processor](../queues-and-stream-processing/stream-processing-and-cdc.md) over the last hour, give new searches more weight, and mix this small list with the big one when answering.

## Data Model / APIs

```text
GET /v1/suggestions?q=sys&limit=5
-> 200 { "q": "sys", "items": ["system design", "system32", ...] }
```

Return `q`, so that the browser can ignore a late answer for an older text **[Added]**.

| Store | Key | Value |
| --- | --- | --- |
| Log | Time | Query, hashed user, country |
| Aggregates | (week, query) | Count |
| Trie DB and cache | `version:prefix` | Top 5 |

For several countries, build a separate trie for each. "Football" means different things in different places.

## Trade-offs & Failure Modes

- **Fresh or cheap:** a daily build costs seven times as much as a weekly one. Choose by product.
- **Memory or speed:** storing the top 5 in each node uses more memory and avoids all searching.
- **Cache server down:** replicas take over, or show **no** suggestions. The search box must still work. That is [graceful degradation](../monitoring-and-resilience/resilience-and-fault-tolerance.md).
- **The builder fails:** yesterday's version stays live. Old is better than empty.
- **Manipulation:** bots search for a brand a million times. Count each user once per day.

## Components Used

- [Autocomplete and Prefix Search](../search/autocomplete-and-prefix-search.md) for the trie
- [Batch Processing](../databases-and-storage/batch-processing.md) for counting
- [Caching Fundamentals and Strategies](../caching/caching-fundamentals-and-strategies.md) and [Content Delivery Networks (CDN)](../networking-and-traffic/cdn.md) for serving
- [Sharding and Partitioning](../distributed-data/sharding-and-partitioning.md) for splitting prefixes
- [Stream Processing and Change Data Capture](../queues-and-stream-processing/stream-processing-and-cdc.md) for trending searches
- [Full-Text Search and Inverted Indexes](../search/full-text-search-and-inverted-indexes.md) for what happens after Enter

## Key facts

- Separate the offline pipeline that builds suggestions from the online path that serves them.
- Each typed letter can cause a request, so traffic is many times the search volume.
- Responses should arrive within about 100 ms.
- Store the top results for each prefix, so a request needs one lookup.
- Build a new version beside the old one and switch over at once.
- Shard by past distribution, not simply by first letter.
- Debouncing and browser caching remove most requests.

## Commonly confused

- **Autocomplete vs search:** Autocomplete suggests queries. Search returns documents.
- **Data gathering vs query service:** Data gathering is slow and works on logs. The query service is fast and only reads.
- **Filter layer vs offline clean-up:** The filter blocks a suggestion immediately. The clean-up removes it from the data for good.

## Prerequisites

- [Autocomplete and Prefix Search](../search/autocomplete-and-prefix-search.md)
- [Batch Processing](../databases-and-storage/batch-processing.md)
- [Caching Fundamentals and Strategies](../caching/caching-fundamentals-and-strategies.md)
