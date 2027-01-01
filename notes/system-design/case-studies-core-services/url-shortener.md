---
title: Design a URL Shortener
subject: system-design
topic: case-studies-core-services
source: "System Design Interview (Alex Xu)"
source_pages: [143, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155]
printed_pages: []
status: in_review
---

# Design a URL Shortener

> **Interview focus:** The most common warm-up design. Marks come from four places: **Base62 and code length**, how you avoid collisions, **301 or 302**, and a cache for a read-heavy load.

## Problem & Requirements

Turn a long address into a short one, and send visitors of the short one to the original. Like a cloakroom: hand in something bulky, get a small ticket.

**Functional**

- Create a short URL from a long one.
- Redirect from short to long.
- Letters and digits only, as short as possible.
- Not in scope: editing and deleting. **Ask** about custom names, expiry and click statistics.

**Non-functional**

- Redirects must be fast and **highly available**. If creating is down for a minute, few notice. If redirecting is down, millions of links on the web are broken.
- Codes should not be easy to guess, if links may be private **[Added]**.

## Back-of-the-Envelope Estimates

| Quantity | Calculation | Result |
| --- | --- | --- |
| Writes | 100 million per day ÷ 86,400 | ≈ 1,160 per second |
| Reads | 10 reads per write | ≈ 11,600 per second |
| Links in 10 years | 100 million × 365 × 10 | 365 billion |
| Storage | 365 billion × 100 bytes | **36.5 TB** |
| Cache **[Added]** | 20% of one day's reads: 200 million × 100 bytes | ≈ 20 GB |

> **[Corrected]** SDI gives 365 TB. It multiplies by 10 years twice, as the 365 billion already covers all ten years. With IDs, indexes and timestamps, plan for about 100 to 200 TB including replicas.

**How long is the code?** There are 62 characters (0-9, a-z, A-Z).

| Length | Combinations |
| --- | --- |
| 6 | 56.8 billion, too few |
| **7** | **3.5 trillion**, enough for 365 billion |

## High-Level Architecture

![Create requests use an ID generator and the database, while redirects go through a cache](./assets/url-shortener.svg)

**Create:** get a unique number, turn it into Base62, save the pair, return the code.

**Redirect:** look in the cache, then in the database, and answer with a redirect. Not found in either: 404.

## Deep Dives & Bottlenecks

### How to make the code

**Option 1: hash and shorten.** Take the first 7 characters of a hash such as MD5. Different URLs can share those 7 characters (a **collision**), so check the database, and if the code is taken, add something and hash again. A Bloom filter avoids many of these checks.

**Option 2: unique number to Base62.** Use an [ID generator](../distributed-systems-and-building-blocks/unique-id-generator.md) and write the number in base 62. Different numbers always give different codes, so **there are no collisions**.

```python
ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

def base62(n):
    out = ""
    while n:
        n, r = divmod(n, 62)
        out = ALPHABET[r] + out
    return out or "0"

base62(11157)           # "2TX"
base62(2009215674938)   # "zn9edcu"
```

| | Hash and resolve | ID and Base62 |
| --- | --- | --- |
| Length | Fixed | Grows with the number |
| Collisions | Possible, need checks | **None** |
| Needs an ID generator | No | Yes |
| Next code can be guessed | No | **Yes**, if IDs are consecutive |

**[Added]** **Watch the length.** A full 64-bit Snowflake ID becomes about **11** characters. For 7, use a smaller counter: give each server a **range** of a million numbers from a central table. To stop guessing, mix the bits with a reversible scramble before encoding.

### 301 or 302

| | 301 Moved Permanently | 302 Found (temporary) |
| --- | --- | --- |
| Browser | Remembers it and skips you next time | Asks you every time |
| Load on you | Lower | Higher |
| Click statistics | **Lost** | Complete |
| Can you change the target? | Not for people who have it cached | Yes |

Say: "302, because click statistics are the business. 301 if load is the main concern."

### The same URL twice

Should one long URL always get the same code? Then you need an index on a **hash** of the long URL and a check on every create. **[Added]** Many services simply create a new code each time. It is easier, and every customer gets their own statistics.

### Counting clicks

Do not run `UPDATE ... clicks + 1` during the redirect. It slows it down, and a popular link becomes a locked row. Send an event to a [queue](../queues-and-stream-processing/message-queues-and-pubsub.md) and count in the background.

### Popular links

One link in a famous post can get most of the traffic. The Redis cache handles it, plus a local cache of a few seconds in each server ([Cache Invalidation and Failure Modes](../caching/cache-invalidation-and-failure-modes.md)). Links never change, so caching is easy here.

## Data Model / APIs

```text
POST /api/v1/urls        { "long_url": "https://..." }   -> 201 { "short_url": "https://sho.rt/zn9edcu" }
GET  /{code}             -> 302 Location: https://...
```

| Column | Type | Note |
| --- | --- | --- |
| `id` | bigint | Primary key |
| `short_code` | varchar(10) | Unique index |
| `long_url` | text | |
| `user_id`, `created_at`, `expires_at` | | **[Added]** |

The only hot query is a lookup by code. So any key-value store fits, or a relational database sharded by `short_code`.

## Trade-offs & Failure Modes

- **Cache down:** 11,600 reads per second reach the database. Use replicas, and run several cache nodes.
- **ID generator down:** creating stops, and redirects continue. With ranges, servers can go on for a while.
- **Abuse:** [limit](../authentication-and-security/rate-limiting.md) creation by user and IP. **[Added]** Check targets against lists of dangerous sites, because short links hide phishing.
- **Looking up codes that do not exist:** cache the 404 for a short time.
- **Replication lag:** a link opened the moment after it was created may be missing on a replica. On a miss, ask the leader.

## Components Used

- [Unique ID Generator](../distributed-systems-and-building-blocks/unique-id-generator.md) for numbers without collisions
- [Caching Fundamentals and Strategies](../caching/caching-fundamentals-and-strategies.md) for redirects
- [Sharding and Partitioning](../distributed-data/sharding-and-partitioning.md) by short code
- [Rate Limiting](../authentication-and-security/rate-limiting.md) against abuse
- [Message Queues and Pub/Sub](../queues-and-stream-processing/message-queues-and-pubsub.md) for click events
- [REST API Design](../apis-and-communication/rest-api-design.md) for status codes

## Key facts

- Seven Base62 characters give about 3.5 trillion codes.
- Converting a unique ID to Base62 cannot produce collisions.
- Hash-based codes need a collision check.
- A 301 is cached by browsers and hides later clicks. A 302 keeps every click visible.
- The system is read-heavy, and links hardly ever change, so it caches very well.
- Count clicks asynchronously through a queue.

## Commonly confused

- **301 vs 302:** 301 is permanent and cached by the browser. 302 is temporary, so each click reaches your server.
- **Base62 vs hashing:** Base62 is a reversible way to write a number. Hashing mixes the input and can collide.
- **Base62 vs Base64:** Base64 also uses `+` and `/`, which have a special meaning in URLs.

## Prerequisites

- [Unique ID Generator](../distributed-systems-and-building-blocks/unique-id-generator.md)
- [Caching Fundamentals and Strategies](../caching/caching-fundamentals-and-strategies.md)
- [REST API Design](../apis-and-communication/rest-api-design.md)
