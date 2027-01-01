---
title: RPC, gRPC and GraphQL
subject: system-design
topic: apis-and-communication
source: "Designing Data-Intensive Applications (Kleppmann)"
source_pages: [149, 150, 151, 152, 153, 154]
printed_pages: ["127", "128", "129", "130", "131", "132"]
status: in_review
---

# RPC, gRPC and GraphQL

> **Interview focus:** "REST, gRPC or GraphQL here, and why?" Also why a network call must never be treated like a function call.

Three ways to order food. **REST** is a fixed menu of dishes. **RPC** is calling the kitchen: "make me this". **GraphQL** is a form where you tick exactly the ingredients you want.

## RPC and its big illusion

A **Remote Procedure Call** makes a request to another machine look like a local function: `user = getUser(7)`. Convenient, and misleading:

| | Local call | Network call |
| --- | --- | --- |
| Outcome | Result or exception | Result, error, or **no answer at all** |
| After a timeout | Does not happen | You do not know whether it ran |
| Retry | Harmless question | May do the action **twice** |
| Time | Nanoseconds | Under 1 ms to many seconds |
| Arguments | Pass a pointer | Everything must be encoded |

So good RPC frameworks do not hide the network. They expose timeouts, errors and asynchronous results. Your design still needs deadlines, retries with idempotency, and circuit breakers (see [Resilience and Fault Tolerance](../monitoring-and-resilience/resilience-and-fault-tolerance.md)).

## gRPC

**gRPC** is RPC with Protocol Buffers as the format. **[Added]** It runs over HTTP/2. You write the contract, and tools generate the client and server code:

```protobuf
service OrderService {
  rpc GetOrder (GetOrderRequest) returns (Order);
  rpc WatchOrder (GetOrderRequest) returns (stream OrderStatus);
}
```

**[Added]** What you gain:

- Small binary messages and many calls over one connection.
- Four styles: single call, server stream, client stream, and both at once.
- Typed contracts that fail at compile time, not in production.
- **Deadlines** that travel with the call, so services stop working on requests nobody is waiting for.

What it costs: browsers cannot speak it directly (you need gRPC-Web and a proxy), you cannot read it with plain `curl`, and it needs L7 load balancing (see [Proxies and Load Balancers](../networking-and-traffic/proxies-and-load-balancers.md)).

## GraphQL

**[Added]** One endpoint, and the **client** describes the shape it wants:

```graphql
query {
  user(id: 7) {
    name
    orders(last: 3) { id total }
  }
}
```

It solves two REST pains:

- **Over-fetching:** the mobile app needs a name and gets 40 fields.
- **Under-fetching:** one screen needs `/users/7`, then `/users/7/orders`, then each item.

What it costs:

- **The N+1 problem:** 100 orders, each with its customer, can trigger 1 + 100 database queries. Batch them with a **data loader**: collect the IDs, run one query.
- **Caching is harder:** most requests are a `POST` to one URL, so CDNs and browsers cannot cache by URL. Persisted queries help.
- **Expensive queries:** a client can nest deeply. Limit the depth and the cost.
- **Errors** often come back with HTTP `200`, so monitor the `errors` field.

**Federation** lets each team own its part of the schema (users, orders, reviews). A gateway joins them into one graph, and plans which services to call for each query.

## Which one?

| | REST + JSON | gRPC | GraphQL |
| --- | --- | --- | --- |
| Best for | Public APIs, simple CRUD | Service to service, streaming, low latency | Many clients with different data needs |
| Format | JSON, readable | Protobuf, compact | JSON |
| Browser support | Native | Needs a proxy | Native |
| HTTP caching | Excellent | None | Weak |
| Contract | Optional (OpenAPI) | Required | Required |
| Main risk | Chatty or bloated endpoints | Harder debugging | Costly queries, N+1 |

A common combination: **REST or GraphQL at the edge, gRPC between internal services, and [messages](../queues-and-stream-processing/message-queues-and-pubsub.md) for work that can wait.**

REST is the predominant style for public APIs because it is easy to try and every tool understands it. RPC fits calls between services that one organisation owns.

> **SOAP** is the older XML-based protocol with a large family of standards. You will meet it in banks and older enterprises. Know that it exists, and move on.

## Key facts

- A network call can time out, and then you do not know whether it ran. A local call has no such state.
- gRPC uses Protocol Buffers, generated code and streaming over HTTP/2.
- REST is the common choice for public APIs. gRPC is common between internal services.
- GraphQL lets the client choose fields, which fixes over-fetching and under-fetching.
- The N+1 problem in GraphQL is solved by batching with a data loader.
- GraphQL is harder to cache over HTTP, because queries usually go to one URL.

## Commonly confused

- **RPC vs REST:** RPC is built around actions (`CancelOrder`). REST is built around resources (`/orders/42`).
- **RPC vs message queue:** RPC waits for a reply from a running server. A queue accepts the message even when the receiver is down.
- **GraphQL vs a graph database:** GraphQL is an API query language. It works over any database.
- **Over-fetching vs under-fetching:** Over-fetching returns more than needed. Under-fetching forces extra requests.

## Prerequisites

- [REST API Design](./rest-api-design.md)
- [Encoding and Schema Evolution](./encoding-and-schema-evolution.md)
