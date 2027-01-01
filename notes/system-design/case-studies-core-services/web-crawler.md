---
title: Design a Web Crawler
subject: system-design
topic: case-studies-core-services
source: "System Design Interview (Alex Xu)"
source_pages: [157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173, 174, 175, 176, 177]
printed_pages: []
status: in_review
---

# Design a Web Crawler

> **Interview focus:** It is a graph search that must be **polite**. Expect questions on the URL frontier, duplicate detection, DNS, and how you escape an endless site.

## Problem & Requirements

Start with a few pages, download them, collect their links, and repeat. It sounds like a loop of ten lines. At a billion pages, each line becomes a system.

**Functional**

- Crawl HTML pages for a search engine, 1 billion per month.
- Find new and changed pages.
- Ignore duplicate content.
- Keep pages for 5 years.

**Non-functional**

- **Scalable:** many machines in parallel.
- **Robust:** bad HTML, dead servers and traps are normal.
- **Polite:** never overload somebody's website.
- **Extensible:** images or PDFs can be added later.

## Back-of-the-Envelope Estimates

| Quantity | Calculation | Result |
| --- | --- | --- |
| Pages per second | 1 billion ÷ (30 × 86,400) | ≈ 400, peak 800 |
| Storage per month | 1 billion × 500 KB | 500 TB |
| Storage for 5 years | 500 TB × 60 | **30 PB** |
| Bandwidth **[Added]** | 400 × 500 KB = 200 MB/s | ≈ 1.6 Gbit/s |
| Parallel downloads **[Added]** | 400 per second × 2 s each | ≈ 800 open at once |

Notice that the CPU is not the problem. Waiting for the network and storing the data are.

## High-Level Architecture

![URLs flow from the frontier through downloading, parsing and two duplicate checks, and new links return to the frontier](./assets/web-crawler.svg)

1. **Seed URLs** fill the **URL frontier**, the to-do list.
2. **Downloaders** take URLs, resolve the address through a DNS cache, and fetch the page.
3. The **parser** checks that the page is valid.
4. **Content seen?** compares a hash of the page. Known content is dropped.
5. New pages are stored, and the **link extractor** collects links and makes them absolute.
6. The **filter** removes unwanted types and blocked sites.
7. **URL seen?** lets only new URLs into the frontier.

## Deep Dives & Bottlenecks

### Breadth first, but not simply

The web is a graph: pages are nodes, links are edges. Depth-first search would disappear into one site, so crawlers use **breadth-first** with a queue. A plain queue has two faults: links on a page mostly lead to the **same site**, which then gets hammered, and all pages are treated as **equally important**.

### The URL frontier

Two sets of queues solve both faults:

| | Front queues | Back queues |
| --- | --- | --- |
| Purpose | **Priority** | **Politeness** |
| One queue per | Importance level | **Website** |
| Chosen by | Mostly the high levels, sometimes the low | One worker per queue, with a pause between downloads |

A prioritizer scores a URL by PageRank, traffic and how often it changes. Then a router puts it in the back queue of its site. So one site is visited by **one** worker, one page at a time.

Hundreds of millions of URLs wait here. Keep most on disk, with small buffers in memory for both ends of each queue.

### Politeness

- Read **robots.txt** first, obey it, and cache it.
- Wait between two requests to the same site. **[Added]** A good rule: wait several times as long as the last download took.
- Name your crawler in the `User-Agent`, and slow down on 429 or 503.

### Duplicates

About **30%** of the web is duplicate content.

- **URL seen?** **[Added]** First **normalize**: lowercase the host, drop `#section`, sort parameters. Then use a **Bloom filter**. For 10 billion URLs at 10 bits each, that is 12.5 GB instead of about 1 TB for the URLs themselves. A false positive means that we miss a page now and then, which is fine.
- **Content seen?** Compare hashes instead of full pages. **[Added]** An exact hash misses pages that differ only in an advert. **SimHash** gives similar pages similar fingerprints.

### DNS

A lookup takes 10 to 200 ms and often blocks the thread. At 400 pages per second that matters. Keep your own **DNS cache** and refresh it regularly ([DNS and Request Routing](../networking-and-traffic/dns-and-request-routing.md)).

### Traps

A calendar with a "next month" link never ends. Nor does `/foo/bar/foo/bar/...`. No rule catches all of them. Limit the URL length, the depth and the **number of pages per site**, and block bad sites by hand.

### Going faster

- Split the work by **host**, using [consistent hashing](../distributed-data/consistent-hashing.md), so each site belongs to one machine. Then politeness needs no coordination.
- Put crawlers near the websites they visit.
- Use a **short timeout**. Skip a slow site and come back later.

### Keeping pages fresh

Recrawl according to how often a page **changes** and how important it is. A news page every few minutes, an old article every few months. **[Added]** Use `If-Modified-Since` or `ETag`, and the site answers 304 without sending the page.

### Pages made by JavaScript

Some pages are empty until their scripts run. They need a **headless browser**, which costs many times more. Use it only where needed.

## Data Model / APIs

| Store | Key | Content |
| --- | --- | --- |
| Page content | Hash of the content | Compressed HTML in [object storage](../databases-and-storage/object-and-blob-storage.md) |
| URL table | Hash of the URL | Status, last crawl, ETag, content hash, next visit |
| Host table | Host name | robots.txt, delay, error count |

There is no public API. Internally, downloaded pages go to a [queue](../queues-and-stream-processing/message-queues-and-pubsub.md), so the indexer, an image module or a copyright check can each read them. That is the extensibility.

## Trade-offs & Failure Modes

- **A downloader dies:** its URLs must return to the frontier. Delete a URL only **after** success.
- **Crash of the system:** save the frontier regularly and continue from there.
- **Coverage or freshness:** with a fixed budget, each revisit is a new page that you do not find.
- **Polite or fast:** a site with a million pages at one per second takes 12 days. That is its decision, not yours.
- **Spam and adverts:** filter them early, as they cost storage and harm ranking.

## Components Used

- [Message Queues and Pub/Sub](../queues-and-stream-processing/message-queues-and-pubsub.md) for the frontier and for passing pages on
- [Cache Invalidation and Failure Modes](../caching/cache-invalidation-and-failure-modes.md) for Bloom filters
- [Consistent Hashing](../distributed-data/consistent-hashing.md) to divide hosts
- [DNS and Request Routing](../networking-and-traffic/dns-and-request-routing.md) for the DNS cache
- [Object and Blob Storage](../databases-and-storage/object-and-blob-storage.md) for pages
- [Full-Text Search and Inverted Indexes](../search/full-text-search-and-inverted-indexes.md) as the consumer of the result
- [Resilience and Fault Tolerance](../monitoring-and-resilience/resilience-and-fault-tolerance.md) for timeouts and retries

## Key facts

- A crawler is a breadth-first search over the web with priorities and politeness.
- Front queues handle priority. Back queues handle politeness, with one queue per host.
- Obey robots.txt and wait between requests to the same host.
- A Bloom filter checks seen URLs with little memory and a few false positives.
- Comparing content hashes removes duplicate pages.
- Limits on URL length, depth and pages per site protect against spider traps.
- Dividing work by host makes politeness easy to enforce.

## Commonly confused

- **URL seen vs content seen:** URL seen avoids downloading an address again. Content seen avoids storing the same page found at different addresses.
- **Crawling vs indexing:** Crawling collects pages. Indexing makes them searchable.
- **Crawling vs scraping:** Crawling follows links to discover pages. Scraping extracts certain data from pages you already know.
- **Front queue vs back queue:** Front queues decide what matters most. Back queues decide when a host may be visited.

## Prerequisites

- [Message Queues and Pub/Sub](../queues-and-stream-processing/message-queues-and-pubsub.md)
- [Consistent Hashing](../distributed-data/consistent-hashing.md)
- [Cache Invalidation and Failure Modes](../caching/cache-invalidation-and-failure-modes.md)
- [DNS and Request Routing](../networking-and-traffic/dns-and-request-routing.md)
