---
title: Content Delivery Networks (CDN)
subject: system-design
topic: networking-and-traffic
source: "System Design Interview (Alex Xu)"
source_pages: [23, 24, 25, 264, 277, 278]
printed_pages: []
status: in_review
---

# Content Delivery Networks (CDN)

> **Interview focus:** When a CDN helps, how you get a wrong file **out** of it, and what it costs. "Just add a CDN" without invalidation and cache keys is an incomplete answer.

A publisher does not ship every book from one warehouse. Copies sit in shops near readers. A **Content Delivery Network (CDN)** does this with files: it keeps copies on **edge servers** in many cities (each location is a **PoP**, point of presence).

![User A misses in the CDN edge, which fetches the file from the origin, then user B gets a hit](./assets/cdn-flow.svg)

Distance is the whole point. California to Europe and back takes about 150 ms, and no faster server can change that. A nearby edge can answer in around 10 to 20 ms, and your own servers never see the request.

## Pull and push

**[Added]**

| | Pull CDN | Push CDN |
| --- | --- | --- |
| How files arrive | The edge fetches on the first miss | You upload them in advance |
| First visitor | Slower | Fast |
| Work for you | Very little | You manage uploads and removal |
| Best for | Websites, many changing files | Few, large, predictable files: game patches, video releases |

Most sites use pull.

## Cache keys

**[Added]** The **cache key** decides whether two requests count as the same file. By default it is roughly host + path + query string.

- **Too specific:** if `?utm_source=...` is in the key, the same page is cached a thousand times and the hit rate collapses.
- **Too general:** if the page differs by language but the key ignores it, users get the wrong language. If a **logged-in** page is cached without care, one user sees another user's data.

Mark personal responses `Cache-Control: private, no-store`.

## How long to keep a file

The origin sends a TTL with the file. Too long, and users see old content. Too short, and the edge keeps going back to the origin.

The neat trick is to **never change a file**. Put a version or content hash in the name:

```text
app.9f3c2a.js     Cache-Control: public, max-age=31536000, immutable
index.html        Cache-Control: no-cache
```

Assets live for a year. The small HTML page is checked each time and points to the newest names. A new release is just new names.

## Getting a bad file out

| Method | Speed | Note |
| --- | --- | --- |
| Wait for the TTL | Slow | Fine for harmless changes |
| **Purge** through the CDN's API | Seconds to minutes | Browsers may still hold their own copy |
| **Versioned URL** | Immediate | Cleanest, needs the page to point to the new name |

> **[Added]** The source versions files with a query string (`image.png?v=2`). That works only if the CDN includes the query string in the cache key. A hash in the file name is safer.

## Dynamic content

**[Added]** A CDN helps even when a response cannot be cached:

- The TLS handshake ends at the nearby edge, and the edge keeps warm connections to the origin.
- Traffic takes the CDN's own, better routes.
- **Micro-caching:** holding a popular page for even 1 second turns 5,000 requests a second into about 1 per edge.
- **Edge functions** run small pieces of code, such as redirects or login checks.

## Cost

CDNs charge for data transferred. Traffic usually follows a **long tail**: a few files get most of the views.

- Serve the popular files from the CDN and the rest from your own storage.
- Do not copy region-specific content to the whole world.
- At Netflix scale, build your own CDN and place servers inside internet providers.

## Failure modes

- **CDN outage:** let clients fall back to the origin, or use two CDNs. Be careful: an origin sized for 5% of the traffic cannot take 100%.
- **Stampede:** a popular file expires everywhere at once and every edge asks the origin. An **origin shield** (one middle cache) **[Added]** merges those requests. See [Cache Invalidation and Failure Modes](../caching/cache-invalidation-and-failure-modes.md).
- **Private files:** use **signed URLs** that expire. See [Object and Blob Storage](../databases-and-storage/object-and-blob-storage.md).

## Key facts

- A CDN serves content from edge servers near users, which cuts latency and origin load.
- A pull CDN fetches on the first miss. A push CDN is filled in advance.
- The cache key decides which requests share a cached copy.
- Content-hashed file names allow very long TTLs without serving stale files.
- CDN cost grows with data transferred, so keep rarely used files out of it.
- Plan for a CDN failure: fall back to the origin or to a second CDN.

## Commonly confused

- **CDN vs application cache:** A CDN caches HTTP responses near users. An application cache holds data objects near servers.
- **Purge vs versioning:** A purge removes an old copy. Versioning makes the old copy irrelevant.
- **no-cache vs no-store:** `no-cache` stores the copy but checks it before each use. `no-store` never stores it.
- **CDN vs multi-region deployment:** A CDN copies content. Multi-region also runs your application and database near users.

## Prerequisites

- [DNS and Request Routing](./dns-and-request-routing.md)
- [Proxies and Load Balancers](./proxies-and-load-balancers.md)
- [Hypertext Transfer Protocol (HTTP)](../../cn/application-layer/http.md)
