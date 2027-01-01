---
title: Design a News Feed System
subject: system-design
topic: case-studies-social-and-realtime
source: "System Design Interview (Alex Xu); Designing Data-Intensive Applications (Kleppmann)"
source_pages: ["SDI 197", "SDI 198", "SDI 199", "SDI 200", "SDI 201", "SDI 202", "SDI 203", "SDI 204", "SDI 205", "SDI 206", "SDI 207", "SDI 208", "DDIA 31", "DDIA 32", "DDIA 33"]
printed_pages: ["9", "10", "11"]
status: in_review
---

# Design a News Feed System

> **Interview focus:** **Fan-out on write or on read**, and the celebrity problem. If you reach the hybrid answer with numbers, you have passed the core of this question.

## Problem & Requirements

You open the app and see recent posts from the people you follow. The same question as the Twitter timeline or the Instagram feed.

**Functional**

- Publish a post with text, images or video.
- See a feed of posts by friends, newest first.
- Up to 5,000 friends. **Ask** about followers, as one-way following allows millions.

**Non-functional**

- The feed opens fast, in under about 200 ms.
- A post may take some seconds to appear. **Eventual consistency** is fine.
- Reading is far more common than posting.

## Back-of-the-Envelope Estimates

For 10 million daily users. The assumptions are **[Added]**:

| Quantity | Calculation | Result |
| --- | --- | --- |
| Feed reads | 10 million × 10 per day ÷ 86,400 | ≈ 1,160 per second |
| New posts | 10 million × 0.2 ÷ 86,400 | ≈ 23 per second |
| Feed inserts | 23 × 300 friends | ≈ 7,000 per second |
| Feed cache | 10 million × 500 IDs × 8 bytes | 40 GB |

**Real numbers from Twitter in 2012:** 4,600 posts per second on average and 12,000 at peak, but **300,000** feed reads per second. With about 75 followers on average, 4,600 posts became **345,000** inserts per second. Posting was never the problem. The **fan-out** was.

## High-Level Architecture

![Posts of normal authors are pushed into each follower's feed cache, and celebrity posts are pulled when the feed is read](./assets/news-feed.svg)

**Publishing:** save the post, answer the author at once, and let workers deliver it in the background.

**Reading:** get the list of post IDs from the feed cache, add celebrity posts, fill in the details, return.

## Deep Dives & Bottlenecks

### Two ways to build a feed

**Fan-out on read (pull):** when you open the app, collect the latest posts of everybody you follow and sort them. Like walking to 300 friends and asking for news.

**Fan-out on write (push):** when someone posts, put the post into the feed of every follower. Like a postman with letters for 300 letter boxes.

| | On write (push) | On read (pull) |
| --- | --- | --- |
| Opening the feed | **Fast**, it is ready | Slow, many lookups |
| Posting | Expensive with many followers | Cheap |
| Inactive users | Work is wasted | No waste |
| Celebrities | **Terrible** | Fine |
| Best when | Most users have few followers | Few reads, or huge accounts |

Twitter began with pull, could not keep up with the reads, and moved to push. Since feeds are read about a hundred times more than posts are written, it pays to do the work when writing.

### The celebrity problem

Someone with 30 million followers posts once. That is **30 million inserts**. Twitter wanted delivery within 5 seconds, which would be 6 million inserts per second for a single post.

**The hybrid** solves it:

- **Normal authors:** push.
- **Celebrities:** do not push. Each reader pulls their recent posts and merges them in.

One celebrity's posts are the same for everyone, so they are cached once and read by all. **[Added]** Also skip users who have been away for a month. Build their feed when they return.

### The fan-out step

1. Get the list of followers.
2. Remove those who muted or blocked the author, and apply privacy settings.
3. Put (post ID, followers) on a [queue](../queues-and-stream-processing/message-queues-and-pubsub.md) in portions.
4. Workers add the ID at the front of each feed and cut the list to, say, 500.

**Store only IDs, never whole posts.** It saves memory, and an edited or deleted post needs a change in one place.

### Reading

1. Get 20 IDs from the feed cache.
2. Merge recent celebrity posts.
3. **Hydrate:** load text, author, counters, and "did I like this?" from caches, in one batch request.
4. **[Added]** Filter **again** for blocked and deleted posts, as they may have changed since the push.
5. Images and videos come from the [CDN](../networking-and-traffic/cdn.md).

**[Added]** **Page with a cursor** ("20 posts older than ID X"), not with an offset. New posts arrive all the time, and an offset would show some twice.

### Five caches

| Cache | Holds |
| --- | --- |
| Feed | Post IDs for each user |
| Content | Posts, with a hot section for popular ones |
| Social graph | Followers and following |
| Action | Who liked or replied |
| Counters | Likes, replies, followers |

A like counter on a viral post is a [hot key](../caching/cache-invalidation-and-failure-modes.md). Count in several parts and add them up.

### Ranked feeds

**[Added]** Modern feeds are not in time order. Collect perhaps 500 candidates, score each with a model (will this person like, reply, watch?), then mix for variety. The design stays the same, with a ranking service between merging and hydrating.

## Data Model / APIs

```text
POST /v1/posts              { "text": "Hello", "media_ids": ["m_81"] }   -> 201
GET  /v1/feed?cursor=...    -> 200 { "items": [...], "next_cursor": "..." }
```

The user comes from the login token, never from a parameter.

| Data | Store | Key |
| --- | --- | --- |
| Posts | Sharded SQL or wide-column | `author_id`, then `post_id` |
| Follows | Key-value or SQL, in both directions | `user_id` |
| Feed | Redis list or sorted set | `user_id` |
| Media | Object storage | |

Use [Snowflake IDs](../distributed-systems-and-building-blocks/unique-id-generator.md): sorting by ID is then sorting by time.

## Trade-offs & Failure Modes

- **The feed cache is lost:** rebuild by pulling. Slower, but nothing is gone, as it is only derived data.
- **Workers fall behind:** posts show up late. Watch the queue lag.
- **Your own post is missing:** show it from the app at once, as you expect read-your-writes.
- **Unfollow:** old posts remain until you filter them when reading.
- **Where is the line** for a celebrity? Perhaps 10,000 or 100,000 followers. Tune it by measuring.

## Components Used

- [Message Queues and Pub/Sub](../queues-and-stream-processing/message-queues-and-pubsub.md) for fan-out
- [Caching Fundamentals and Strategies](../caching/caching-fundamentals-and-strategies.md) for feeds and posts
- [Sharding and Partitioning](../distributed-data/sharding-and-partitioning.md) and its hot key problem
- [Replication](../distributed-data/replication.md) for read-your-writes
- [Unique ID Generator](../distributed-systems-and-building-blocks/unique-id-generator.md) for ordering
- [Object and Blob Storage](../databases-and-storage/object-and-blob-storage.md) and [Content Delivery Networks (CDN)](../networking-and-traffic/cdn.md) for media
- [Design a Notification System](../case-studies-core-services/notification-system.md) for "Asha posted"

## Key facts

- Fan-out on write precomputes each follower's feed, so reading is fast.
- Fan-out on read builds the feed on request, so posting is cheap.
- A celebrity's post makes fan-out on write very expensive.
- The hybrid pushes normal authors and pulls celebrities.
- The feed cache stores post IDs, not whole posts.
- Hydration turns IDs into complete posts.
- Use cursor pagination, because the feed changes while people scroll.

## Commonly confused

- **Fan-out on write vs on read:** On write does the work when posting. On read does it when opening the feed.
- **Friends vs followers:** Friendship is mutual and limited. Following is one-way, and its size has no limit.
- **Feed cache vs post cache:** The feed cache holds the list of IDs for a user. The post cache holds the content of each post.
- **Cursor vs offset pagination:** A cursor continues after a given item. An offset counts from the top, and shifts when new posts arrive.

## Prerequisites

- [Caching Fundamentals and Strategies](../caching/caching-fundamentals-and-strategies.md)
- [Message Queues and Pub/Sub](../queues-and-stream-processing/message-queues-and-pubsub.md)
- [Sharding and Partitioning](../distributed-data/sharding-and-partitioning.md)
- [Unique ID Generator](../distributed-systems-and-building-blocks/unique-id-generator.md)
