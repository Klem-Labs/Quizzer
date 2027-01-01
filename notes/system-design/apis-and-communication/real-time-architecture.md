---
title: Real-Time Architecture
subject: system-design
topic: apis-and-communication
source: "System Design Interview (Alex Xu)"
source_pages: [214, 215, 216, 217, 218, 219, 220, 298, 299]
printed_pages: []
status: in_review
---

# Real-Time Architecture

> **Interview focus:** Choosing between long polling, SSE and WebSocket for a **specific** feature, and explaining how a message finds the right server when a million sockets are open.

Waiting for a parcel, you can phone the shop every five minutes (**short polling**), ask them to keep you on the line until it ships (**long polling**), listen to an announcement channel (**SSE**), or keep an open call where both can talk (**WebSocket**).

HTTP was built for the client to ask first. Real-time features need the **server** to speak first.

![Message timelines for short polling, long polling, Server-Sent Events and WebSocket](./assets/realtime-techniques.svg)

## The options

| | Short polling | Long polling | SSE **[Added]** | WebSocket |
| --- | --- | --- | --- | --- |
| How | Ask every N seconds | Server holds the request until there is news | One HTTP response that never ends | HTTP connection upgraded to a two-way channel |
| Direction | Client asks | Client asks | Server to client | Both ways |
| Delay | Up to N seconds | Low | Very low | Very low |
| Wasted work | High, mostly "no news" | Some reconnects | Low | Low |
| Reconnect | Not needed | Built into the loop | **Automatic**, resumes from the last event ID | You write it |
| Good for | A job status page | Rare notifications | Feeds, live scores, AI text streaming | Chat, games, shared editing |

**How to choose**

1. Is a delay of 10 to 30 seconds fine? Use short polling. It is the simplest.
2. Do updates flow only from server to client? Use SSE, or long polling if updates are rare.
3. Do both sides send often? Use WebSocket.

Google Drive is a good example. It tells your laptop that a file changed, which is one-way and infrequent, so long polling is enough. A chat app needs both directions, so it uses WebSocket.

## WebSocket in brief

The client sends a normal HTTP request asking to **upgrade**. The server agrees, and the same TCP connection becomes a two-way message channel. It uses ports 80 and 443, so firewalls usually let it pass. Login, profile and settings should stay on plain HTTP. Use the socket only for what needs it.

## WebRTC

**[Added]** For voice and video calls, **WebRTC** sends media **directly between browsers**, mostly over UDP, because a late frame is worse than a lost one.

- **Signaling:** the two sides first swap connection details through your server, often over a WebSocket.
- **STUN** tells a client its public address. **TURN** relays the media when a direct path is impossible (see [Private Addresses and NAT](../../cn/ip-addressing/private-addresses-and-nat.md)).
- Group calls send each stream once to an **SFU** server, which forwards it to the others.

## Scaling stateful connections

Ordinary web servers are stateless, so any server can answer. A WebSocket server is **stateful**: Asha's connection lives on server 3 and nowhere else.

**Memory is rarely the limit.** At about 10 KB per connection, 1 million connections need about 10 GB. One machine could hold them, but it would be a terrible single point of failure.

**[Added]** **The routing problem.** Asha (server 3) writes to Ravi (server 8). How does server 3 reach him?

| Approach | How | Trade-off |
| --- | --- | --- |
| **Connection registry** | Redis maps user to server, and server 3 sends to server 8 | Precise, but the registry must be kept fresh |
| **Pub/sub** | Server 8 subscribes to Ravi's channel, and server 3 publishes there | Simple, with more traffic on the bus |
| **Consistent hashing** | A user ID always maps to the same server | No lookup, but users move when servers change |

Keep these **gateway** servers thin: hold sockets and pass messages. Put business logic in stateless services behind them, so that deploying new logic does not drop a million connections.

## What goes wrong

**[Added]**

- **Silent disconnects:** a phone enters a tunnel and no one is told. Send **heartbeats**, and close the socket after a few misses.
- **Reconnect storm:** a server with 100,000 sockets restarts and all of them return in the same second. Reconnect with **random delays** and drain servers slowly.
- **Missed messages:** the client reconnects and sends "my last message was 4512", and the server replays the rest. The socket is for speed. The **database** is the source of truth.
- **Slow clients:** their unsent messages fill server memory. Limit the buffer, then drop messages or disconnect.

## Key facts

- Short polling asks repeatedly. Long polling holds the request open until there is news.
- SSE is a one-way stream from server to client over plain HTTP, with automatic reconnect.
- WebSocket starts as HTTP and is upgraded to a persistent two-way connection.
- WebRTC sends audio and video directly between clients and needs a signaling server to set up.
- WebSocket servers are stateful, so messages must be routed to the server that holds the connection.
- Use heartbeats to detect dead connections and random delays to avoid reconnect storms.

## Commonly confused

- **Long polling vs WebSocket:** Long polling makes a new request for every reply. A WebSocket keeps one connection for many messages.
- **SSE vs WebSocket:** SSE is server to client only. WebSocket works both ways.
- **WebSocket vs push notification:** A WebSocket needs the app to be open. A push notification reaches a closed app through Apple or Google.
- **STUN vs TURN:** STUN helps two clients connect directly. TURN carries the traffic when they cannot.

## Prerequisites

- [Proxies and Load Balancers](../networking-and-traffic/proxies-and-load-balancers.md)
- [REST API Design](./rest-api-design.md)
- [TCP Connection Management](../../cn/transport-layer/tcp-connection-management.md)
