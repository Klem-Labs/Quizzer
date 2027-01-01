---
title: Caching Fundamentals and Strategies
subject: system-design
topic: caching
source: "System Design Interview (Alex Xu); Designing Data-Intensive Applications (Kleppmann)"
source_pages: ["SDI 20", "SDI 21", "SDI 22", "DDIA 107", "DDIA 108"]
printed_pages: ["85", "86"]
status: in_review
---

# Caching Fundamentals and Strategies

> **Interview focus:** Naming the caching pattern, saying **who** writes to the cache and **when**, and what the user sees if the cache dies. "Add Redis" on its own earns nothing.

You keep milk in the fridge instead of walking to the shop for every cup of tea. The fridge is small, nearby, and sometimes the milk goes off. That is a cache: **fast, limited, and possibly stale**.

## When does a cache pay off?

Use one when data is **read often, changed rarely, and costly to get**. Skip it when every read must be exact, or when requests rarely repeat.

**[Added]** The **hit rate** decides everything. Say a cache read takes 1 ms and a database read takes 50 ms (on a miss you pay for both):

$$\text{average} = h \times 1 + (1-h) \times 51$$

| Hit rate $h$ | Average read | Database load at 10,000 reads/s |
| --- | --- | --- |
| 50% | 26 ms | 5,000/s |
| 90% | 6 ms | 1,000/s |
| 99% | 1.5 ms | 100/s |

Going from 90% to 99% looks small, but it cuts the database load by **ten times**. The reverse is the danger: a small drop in hit rate can flood the database.

## Where caches live

| Layer | Example | Shared by | Watch out for |
| --- | --- | --- | --- |
| Browser | `Cache-Control` headers | One user | You cannot purge it |
| [CDN](../networking-and-traffic/cdn.md) | Images, scripts | A region | Cache keys |
| **Local** (in the app's memory) | Country list | One server | Each server may hold a different version |
| **Distributed** | Redis, Memcached | All servers | A network hop of about 0.5 ms |
| Database | Buffer pool | All queries | Managed for you |

Local is fastest. Distributed is consistent between servers and survives app restarts. Big systems combine them: a tiny local cache for the hottest items, then Redis.

## The strategies

![Data flow in cache-aside, read-through, write-through and write-back](./assets/cache-strategies.svg)

| Strategy | Read or write | How it works | Good for | Weak point |
| --- | --- | --- | --- | --- |
| **Cache-aside** | Read | The app checks the cache, reads the DB on a miss, then fills the cache | The default for most apps | First read is slow, stale data is possible |
| **Read-through** | Read | The cache itself loads from the DB | Cleaner app code | The cache must know your data source |
| **Write-through** | Write | Write to cache and DB before replying | Data read soon after it is written | Slower writes, caches unused data |
| **Write-back** (write-behind) | Write | Write to the cache, flush to the DB later | Very heavy writes, counters | **Data loss** if the cache dies first |
| **Write-around** | Write | Write only to the DB | Data that is rarely read again | First read is a miss |

> **[Corrected]** The source describes cache-aside but calls it read-through. The difference is who talks to the database: the application (cache-aside) or the cache (read-through).

**Cache-aside in code:**

```python
def get_user(user_id):
    key = f"user:{user_id}"
    user = cache.get(key)
    if user is None:
        user = db.query("SELECT * FROM users WHERE id = %s", user_id)
        cache.set(key, user, ttl=300)
    return user

def update_user(user_id, data):
    db.update("users", user_id, data)
    cache.delete(f"user:{user_id}")   # delete, do not update
```

**[Added]** **Why delete instead of update?** Two writers, A then B, save to the database in that order. But their cache updates may arrive as B then A, and the cache now holds A's old value until it expires. A delete has no value to get wrong: the next read loads the truth. See [Cache Invalidation and Failure Modes](./cache-invalidation-and-failure-modes.md).

## Redis or Memcached

**[Added]**

| | Redis | Memcached |
| --- | --- | --- |
| Data types | Strings, hashes, lists, sets, sorted sets, streams | Strings only |
| Persistence | Optional snapshots and append-only log | None |
| Replication, failover | Built in | None |
| Threads | Commands run on one main thread | Multi-threaded |
| Extras | Pub/sub, Lua scripts, expiry, locks | Simple and very fast |
| Choose for | Almost everything | Plain, large key-value caching |

Redis's single command thread is a feature: each command is **atomic**, so `INCR` is a safe counter. It is also a trap: one slow command such as `KEYS *` blocks everybody.

**Sorted sets** are the classic Redis interview answer for leaderboards: `ZADD board 950 asha`, then `ZREVRANGE board 0 9` for the top 10.

Redis saves to disk **asynchronously** by default, so a crash can lose the last moments of writes. Treat it as a cache and not as the source of truth, unless you have planned for that loss.

> **Why are in-memory databases fast?** Not only because they avoid disk reads. A disk database with enough RAM also serves reads from memory. In-memory stores also skip the work of encoding data into disk-friendly formats.

## Design checklist

1. What is the key, and what is the value? Keep values small.
2. What is the TTL? Base it on how stale the data may be.
3. What removes old entries? TTL, a delete on write, or both.
4. What if the cache is down? Can the database survive 100% of the traffic?
5. How much memory? See [Back-of-the-Envelope Estimation](../system-design-foundations/back-of-the-envelope-estimation.md).

## Key facts

- A cache suits data that is read often, changes rarely and is costly to fetch.
- In cache-aside, the application fills the cache after a miss. It is the most common pattern.
- Write-through is safe but slower. Write-back is fast but can lose data.
- After a database write, delete the cached entry instead of updating it.
- Raising the hit rate from 90% to 99% cuts database load by ten times.
- Redis offers rich data types, replication and optional persistence. Memcached is a simple multi-threaded cache.
- Never keep the only copy of important data in a volatile cache.

## Commonly confused

- **Cache-aside vs read-through:** In cache-aside the application queries the database on a miss. In read-through the cache does.
- **Write-through vs write-back:** Write-through updates the database before replying. Write-back replies first and updates the database later.
- **Write-around vs cache-aside:** Write-around is about writes skipping the cache. Cache-aside is about reads. They are often used together.
- **Local vs distributed cache:** A local cache belongs to one server process. A distributed cache is shared by all servers.

## Prerequisites

- [Scaling from Zero to Millions of Users](../system-design-foundations/scaling-zero-to-millions.md)
- [Back-of-the-Envelope Estimation](../system-design-foundations/back-of-the-envelope-estimation.md)
- [Content Delivery Networks (CDN)](../networking-and-traffic/cdn.md)
