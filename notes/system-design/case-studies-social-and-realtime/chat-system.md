---
title: Design a Chat System
subject: system-design
topic: case-studies-social-and-realtime
source: "System Design Interview (Alex Xu)"
source_pages: [210, 211, 212, 213, 214, 215, 216, 217, 218, 219, 220, 221, 222, 223, 224, 225, 226, 227, 228, 229, 230, 231, 232]
printed_pages: []
status: in_review
---

# Design a Chat System

> **Interview focus:** Persistent connections, and how a message finds **the right server** when the two people are connected to different ones. Then message order, offline users, presence and group size.

## Problem & Requirements

**Functional**

- One-to-one chat and groups of up to 100 people.
- Online status.
- Several devices per account, all in sync.
- Push notifications when the user is away.
- Text only, stored forever.

**Non-functional**

- Low delay: it should feel instant.
- **No lost messages**, in the right order within a chat.
- 50 million daily users.

## Back-of-the-Envelope Estimates

The assumptions are **[Added]**:

| Quantity | Calculation | Result |
| --- | --- | --- |
| Messages | 50 million × 40 per day | 2 billion per day |
| Per second | 2 billion ÷ 86,400 | ≈ 23,000, peak about 70,000 |
| Storage | 2 billion × 100 bytes | 200 GB a day, 73 TB a year |
| Open connections | 20% of users at once | 10 million |
| Memory for them | 10 million × 10 KB | 100 GB |
| Chat servers | 100,000 connections each | ≈ 100 |

The source notes that 1 million connections at 10 KB need only 10 GB, which one machine could hold. But never propose **one** server, as it is a single point of failure.

## High-Level Architecture

![Messages go from the sender's chat server into a queue, then to the store and to the receiver's server or to push](./assets/chat-system.svg)

- **Stateless services** for login, profiles and groups use normal HTTP behind a load balancer.
- **Chat servers** are **stateful**: each holds open [WebSocket](../apis-and-communication/real-time-architecture.md) connections.
- **Service discovery** (for example ZooKeeper) tells a client which chat server to use.
- **Presence servers** track who is online.
- **Push** reaches people who are offline ([Design a Notification System](../case-studies-core-services/notification-system.md)).

**Why WebSocket?** The server must be able to **speak first**. Polling wastes requests and is late. Long polling works, but is clumsy for two-way traffic.

## Deep Dives & Bottlenecks

### One message from A to B

1. A sends the message over its WebSocket to chat server 1.
2. Server 1 gets a **message ID**.
3. The message goes into the queue and is **stored**.
4. B is online: it goes to server 2, where B is connected, and down B's WebSocket.
5. B is offline: a push notification is sent.

**How does the system know that B is on server 2?** **[Added]** Keep a small table in Redis: `user B, phone = server 2`. It is written when B connects, and it expires if B's heartbeat stops.

**Ticks** **[Added]**: one tick when the server has **stored** the message, two when B's device confirms, blue when B opens it. Each is a small message going back. If the sender gets no first tick, it sends again with the same **client message ID**, and the server drops the duplicate.

### Message order

Do not sort by time. Two messages can have the same time, and clocks differ.

| ID | Good | Bad |
| --- | --- | --- |
| Auto-increment | Simple | Most NoSQL stores do not have it |
| [Snowflake](../distributed-systems-and-building-blocks/unique-id-generator.md) | Global, sorted | Only roughly sorted across machines |
| **Counter per chat** | Exact order, simple | One counter for each chat |

Order matters only **inside** a chat, so a local counter is enough.

### Several devices

Each device remembers the **highest message ID it has seen**. When it connects, it asks: "what is newer than 8,213?" The phone and laptop catch up on their own, and nothing is missed after a flight without internet.

### Groups

**Small group:** put a copy of the message in each member's inbox. Every device then reads only **one** place. For 100 members that is 100 small writes. WeChat does this, with a limit of 500.

**Large group** of 100,000: copies would be crazy. Store the message **once**, and let members read it from the channel. It is the same choice as push or pull in [Design a News Feed System](./news-feed-system.md).

### Online status

- **Connected** means online. But a phone in a lift loses its connection for 5 seconds, and the green dot must not flicker.
- So use a **heartbeat**: the client sends a signal every 5 seconds. Only after 30 seconds of silence is it offline.
- **Telling friends:** a status change is published to the friends. With 500 friends, that is 500 events for each change. For large groups, load the status only when someone **opens** the list.

### A chat server dies

100,000 people lose their connection at the same moment, and all reconnect. Use random delays, or the next server dies as well. No message is lost, since the store has them all and each device asks for what it missed.

## Data Model / APIs

**Why a key-value or wide-column store?** The amount is huge, mostly **recent** messages are read, reads and writes are about equal, and the access is simple. Facebook Messenger used HBase and Discord used Cassandra. **[Added]** Discord later moved to ScyllaDB.

| Table | Partition key | Sorted by | Columns |
| --- | --- | --- | --- |
| `messages` | `chat_id` | `message_id`, newest first | sender, content, created_at |
| `chat_members` | `chat_id` | `user_id` | role, last_read_id |
| `user_chats` | `user_id` | last activity | `chat_id` |

**[Added]** One very busy chat makes a partition too large. Add a time period to the key: `(chat_id, month)`.

Users, settings and friends stay in a **relational** database.

```text
WebSocket, client to server:  { "type": "send", "client_id": "c-77", "chat_id": 9, "text": "Hi" }
WebSocket, server to client:  { "type": "message", "chat_id": 9, "message_id": 8214, "from": 42, "text": "Hi" }
HTTP:  GET /v1/chats/9/messages?before=8214&limit=50
```

## Trade-offs & Failure Modes

- **Stateful servers** are harder to deploy. Ask clients to reconnect bit by bit ([Stateless Compute and Scaling](../compute-containers-and-delivery/stateless-compute-and-scaling.md)).
- **Store first, then deliver.** The other way round is a little faster, and loses messages in a crash.
- **Photos and videos:** upload to [object storage](../databases-and-storage/object-and-blob-storage.md), and send only the link.
- **End-to-end encryption:** the server sees only scrambled text. So there is no search on the server and no content in the push, and a new device needs the keys.
- **The queue is slow:** messages are late but not lost.

## Components Used

- [Real-Time Architecture](../apis-and-communication/real-time-architecture.md) for WebSockets
- [Message Queues and Pub/Sub](../queues-and-stream-processing/message-queues-and-pubsub.md) between servers
- [Choosing a Database](../databases-and-storage/choosing-a-database.md) and [Sharding and Partitioning](../distributed-data/sharding-and-partitioning.md) for messages
- [Unique ID Generator](../distributed-systems-and-building-blocks/unique-id-generator.md) for ordering
- [Consensus and Coordination](../distributed-systems-and-building-blocks/consensus-and-coordination.md) for service discovery
- [Delivery Semantics and Reliability](../queues-and-stream-processing/delivery-semantics-and-reliability.md) for acknowledgements and duplicates
- [Design a Notification System](../case-studies-core-services/notification-system.md) for offline users

## Key facts

- WebSocket gives a persistent two-way connection, so the server can send at any time.
- Chat servers are stateful. Most other services are stateless.
- A connection table maps each user's device to its chat server.
- Order messages by ID within a chat, not by timestamp.
- Each device syncs by asking for messages after the last ID it has seen.
- Small groups copy a message to each inbox. Large groups store it once.
- Heartbeats with a grace period keep the online status from flickering.

## Commonly confused

- **Long polling vs WebSocket:** Long polling repeats HTTP requests that wait. A WebSocket stays open in both directions.
- **Sent vs delivered vs read:** Sent means the server stored it. Delivered means the device has it. Read means the person opened it.
- **Presence vs connection:** A short loss of connection does not make a user offline. Missing heartbeats for a while does.
- **Inbox per user vs log per chat:** An inbox copies each message to every member. A log stores one copy for the whole chat.

## Prerequisites

- [Real-Time Architecture](../apis-and-communication/real-time-architecture.md)
- [Message Queues and Pub/Sub](../queues-and-stream-processing/message-queues-and-pubsub.md)
- [Unique ID Generator](../distributed-systems-and-building-blocks/unique-id-generator.md)
- [Choosing a Database](../databases-and-storage/choosing-a-database.md)
