---
title: Rate Limiting
subject: system-design
topic: authentication-and-security
source: "System Design Interview (Alex Xu)"
source_pages: [64, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86]
printed_pages: []
status: in_review
---

# Rate Limiting

> **Interview focus:** Token bucket against sliding window, and how to keep a **correct counter across many servers** without a race condition. A full interview question on its own.

A ticket counter lets each person buy 4 tickets an hour. Without the rule, one person takes everything. A **rate limiter** protects against abuse, runaway scripts and surprise bills, and keeps things fair.

## The five algorithms

### Token bucket

![Each request takes a token from a bucket that is refilled at a steady rate](./assets/token-bucket.svg)

Two settings: **bucket size** (the largest burst) and **refill rate** (the long-term average). Each request takes a token. No token, no entry. Amazon and Stripe use it. It is the best default.

### Leaky bucket

Requests wait in a fixed-size queue and leave at a **constant** speed. When the queue is full, new ones are dropped. Good for protecting something that needs a steady flow. Bad for bursts: old requests fill the queue and fresh ones are refused.

### Fixed window counter

One counter per minute. Simple, but it has a hole at the **edge**. With a limit of 5 per minute, 5 requests at 2:00:59 and 5 at 2:01:00 make **10 in two seconds**.

### Sliding window log

Store the time of **every** request, drop those older than a minute, count the rest. Exact, but it uses a lot of memory, since even refused requests may be stored.

### Sliding window counter

Keep only two counters and estimate. Limit 7 per minute. The last minute had 5 requests, this minute has 3 so far, and we are 30% into it. So 70% of the sliding window still lies in the last minute:

$$3 + 5 \times 0.70 = 6.5$$

6.5 is below 7, so the request is allowed. **[Corrected]** The source prints "0.7%" here, but it uses 70%.

| Algorithm | Memory | Bursts | Accuracy |
| --- | --- | --- | --- |
| **Token bucket** | Very low | Allowed, up to the bucket size | Good |
| Leaky bucket | Low | Smoothed away | Good |
| Fixed window | Very low | Double at the edges | Weak |
| Sliding log | **High** | No | Exact |
| **Sliding counter** | Very low | Smoothed | Very close. Cloudflare measured 0.003% wrong decisions |

## Where to put it

- **In the client:** never rely on it, because it can be faked.
- **API gateway or middleware:** the usual place. It stops bad traffic before it costs you anything.
- **Inside the service:** for rules that need business knowledge.
- **Edge or CDN** **[Added]**: against floods and DDoS.

**Limit by what?** User ID or API key where possible. An IP address can be a whole college behind one NAT. Use several rules together: 5 logins a minute per account, 1,000 requests an hour per user, and a global limit for the system.

## What the client sees

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 30
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 0
```

A good client waits, then retries with growing, random delays. For important work, such as orders, you may put refused requests in a queue instead.

## Distributed: the hard part

With 20 servers, each with its own counter, a limit of 100 becomes 2,000. So use a **shared counter** in Redis.

**The race:** two servers read 3, both add 1, both write 4. The real number is 5. Locks would be slow. Instead, make read-check-write a **single atomic step**:

- For a fixed window, `INCR` is already atomic.
- For a token bucket, run a small **Lua script** inside Redis. Nothing else runs in between.

**[Added]**

```lua
-- KEYS[1] bucket   ARGV: rate per second, size, now in seconds
local b = redis.call('HMGET', KEYS[1], 'tokens', 'ts')
local rate, size, now = tonumber(ARGV[1]), tonumber(ARGV[2]), tonumber(ARGV[3])
local tokens = math.min(size, (tonumber(b[1]) or size) + (now - (tonumber(b[2]) or now)) * rate)
local ok = tokens >= 1
if ok then tokens = tokens - 1 end
redis.call('HSET', KEYS[1], 'tokens', tokens, 'ts', now)
redis.call('EXPIRE', KEYS[1], math.ceil(size / rate) * 2)
return ok and 1 or 0
```

Notice that no timer fills the bucket. The tokens are **calculated** from the time that has passed.

**[Added]** **Size:** 10 million users × about 100 bytes = 1 GB. One Redis node is enough for memory. Shard by user ID for throughput.

**If Redis is down?** **[Added]** **Fail open** (let everyone in) keeps the site alive, and is right for most APIs. **Fail closed** (refuse) is right for login attempts. Say which one you choose.

**Many regions:** sharing one counter across the world is slow. Count per region and sync later. Being slightly over the limit is fine.

## Key facts

- A token bucket allows bursts up to the bucket size and limits the average by its refill rate.
- A leaky bucket outputs requests at a constant rate.
- A fixed window can let through twice the limit at a window boundary.
- A sliding window log is exact but uses a lot of memory.
- A sliding window counter estimates from two counters and is cheap and accurate.
- Use an atomic Redis command or Lua script to avoid race conditions.
- Return 429 with `Retry-After` when a client is over its limit.

## Commonly confused

- **Token bucket vs leaky bucket:** A token bucket lets bursts through. A leaky bucket smooths them out.
- **Rate limiting vs load shedding:** Rate limiting enforces a quota per client. Load shedding drops work because the system is overloaded, whoever sent it.
- **429 vs 503:** 429 means **you** sent too much. 503 means the **server** cannot cope.
- **Hard vs soft limit:** A hard limit is never exceeded. A soft limit may be passed for a short time.

## Prerequisites

- [Caching Fundamentals and Strategies](../caching/caching-fundamentals-and-strategies.md)
- [Proxies and Load Balancers](../networking-and-traffic/proxies-and-load-balancers.md)
- [Concurrency and Race Conditions](../../os/synchronization/concurrency-and-race-conditions.md)
