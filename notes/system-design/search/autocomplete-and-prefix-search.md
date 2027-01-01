---
title: Autocomplete and Prefix Search
subject: system-design
topic: search
source: "System Design Interview (Alex Xu)"
source_pages: [240, 241, 242, 243, 244, 245, 246, 247, 248, 249, 250, 251]
printed_pages: []
status: in_review
---

# Autocomplete and Prefix Search

> **Interview focus:** The **trie** with cached top results, and why you rebuild it offline rather than on every keystroke. The complete system is in [Design a Search Autocomplete System](../case-studies-core-services/search-autocomplete-system.md).

You type "sys" and see "system design interview" before you finish. It must appear in about **100 ms**, for every letter, or it feels broken. The trick is to do nearly all the work **before** you type.

## Why not ask the database?

```sql
SELECT query FROM queries WHERE query LIKE 'sys%' ORDER BY frequency DESC LIMIT 5;
```

An index can find the prefix, since there is no leading wildcard. But "s" matches millions of rows, and they must all be **sorted by frequency** to find five. Fine for a small table, too slow for a popular site.

## The trie

A **trie** (prefix tree) stores words by sharing their beginnings. Each step down adds one letter, so every node stands for a prefix.

Simple method for the prefix `tr`:

1. Walk to the node `tr`: $O(p)$ for a prefix of length $p$.
2. Visit everything below it: $O(c)$.
3. Sort and take the best $k$: $O(c \log c)$.

For a short prefix, $c$ is huge. So make two changes.

**1. Limit the prefix length.** Nobody types 200 letters to get a suggestion. Cap it at about 50, and step 1 is constant.

**2. Store the top k in every node.** Now there is no step 2 or 3. Just return the saved list.

![A trie in which each prefix node keeps its two most frequent completions](./assets/trie.svg)

Lookup becomes $O(1)$. The price is **memory**: each query is repeated along its path. A classic space-for-time trade.

**[Added]** **Estimate:** 10 million prefixes × 5 suggestions × 30 bytes = 1.5 GB. Store IDs instead of text and it shrinks much further. It fits in memory.

**[Added]** A minimal version in code:

```python
class Node:
    def __init__(self):
        self.children, self.top = {}, []      # top: [(-freq, query), ...]

def insert(root, query, freq, k=5):
    node = root
    for ch in query:
        node = node.children.setdefault(ch, Node())
        node.top = sorted(node.top + [(-freq, query)])[:k]

def suggest(root, prefix):
    node = root
    for ch in prefix:
        node = node.children.get(ch)
        if node is None:
            return []
    return [q for _, q in node.top]
```

## A trie without a tree

You do not need to serve a tree at all. Flatten it into a **hash table**: the key is the prefix, and the value is its top list.

| Key | Value |
| --- | --- |
| `t` | true, top |
| `tr` | true, tree |
| `to` | top, toy |

Now it fits any key-value store, such as Redis, and is easy to [shard](../distributed-data/sharding-and-partitioning.md).

## Update offline or online?

| | Rebuild offline | Update in place |
| --- | --- | --- |
| How | Count the logs, build a new trie, swap it in | Change the node and **all its ancestors** |
| Freshness | Hours to a week | Seconds |
| Load on the serving path | None | High |
| Use when | General search | Small tries, trending topics |

Updating on every search would mean billions of writes a day, for a list that barely changes. So log the searches, count them in a [batch job](../databases-and-storage/batch-processing.md), and replace the whole trie. You can even count only 1 in 1,000 searches: **sampling** keeps the ranking nearly the same.

**[Added]** For breaking news, keep a small, separate "trending" list from a stream processor and merge it in when serving.

## Small things that matter

- **Debounce:** wait until the user pauses for about 100 ms before sending a request. **[Added]** That removes most requests.
- **Cache in the browser:** suggestions for "sys" hardly change in an hour (`Cache-Control: private, max-age=3600`).
- **Filter** hateful or dangerous suggestions in a layer **in front of** the trie, so you can remove one at once. Delete it from the data later.
- **Ignore late replies:** the answer for "sy" may arrive after the one for "sys". **[Added]** Match each reply to the current text.

## Typos and the middle of words

**[Added]** A plain trie only matches from the **beginning**, with exact spelling.

- To match any **word** ("design" finds "system design"), index each word's start as well.
- **Edge n-grams** in Elasticsearch store `s`, `sy`, `sys` as terms in an [inverted index](./full-text-search-and-inverted-indexes.md).
- For typos, search within a small edit distance, but only after 3 or 4 letters.

## Key facts

- A trie stores strings by shared prefix, and each node represents a prefix.
- Caching the top k completions in each node makes lookups constant time.
- The cost of that cache is extra memory and harder updates.
- Updating one query means updating all its ancestor nodes.
- Most systems rebuild the trie offline from sampled logs.
- A trie can be flattened into a key-value store from prefix to suggestions.

## Commonly confused

- **Autocomplete vs full-text search:** Autocomplete finishes the query from its prefix. Full-text search finds documents that contain the words.
- **Trie vs hash table of words:** A hash table answers "is this word present?" A trie can also answer "what starts with this?"
- **Debounce vs throttle:** Debounce waits for a pause in typing. Throttle allows at most one call per interval.

## Prerequisites

- [Caching Fundamentals and Strategies](../caching/caching-fundamentals-and-strategies.md)
- [Batch Processing](../databases-and-storage/batch-processing.md)
- [Sharding and Partitioning](../distributed-data/sharding-and-partitioning.md)
