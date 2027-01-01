---
title: Serverless and FaaS
subject: system-design
topic: compute-containers-and-delivery
source: "supplemental"
source_pages: []
printed_pages: []
status: in_review
---

# Serverless and FaaS

> **Interview focus:** When would you choose Lambda over a container, and what is a **cold start**? Expect the database connection problem as a follow-up. This note is **[Added]**: the two source books do not cover it.

Owning a car costs money even when it is parked. A taxi costs money only while you ride, but you wait for it to arrive, and it is expensive if you ride all day. **Serverless** is the taxi. There are still servers. They are just not your problem.

## Functions as a service

You upload a **function**. The platform runs it when an **event** arrives, creates as many copies as needed, and removes them afterwards.

```python
def handler(event, context):
    for record in event["Records"]:
        key = record["s3"]["object"]["key"]
        make_thumbnail(key)
```

| Trigger | Example |
| --- | --- |
| HTTP request | A small API |
| File uploaded | Make a thumbnail |
| Queue message | Send an email |
| Schedule | A nightly clean-up |
| Database change | Update a search index |

AWS Lambda, Google Cloud Functions and Azure Functions are typical. **Serverless** is a wider idea: object storage, DynamoDB, or containers that scale to zero (Cloud Run) also count.

## How it scales

On Lambda, one copy handles **one request at a time**. 500 requests at once means 500 copies. So with [Little's law](./stateless-compute-and-scaling.md):

$$\text{copies} = \text{requests per second} \times \text{seconds per request}$$

200 requests per second at 0.25 s each need about 50 copies. With no traffic there are none, and you pay nothing for computing: **scale to zero**.

## Cold starts

If no copy is free, the platform must create one: get a sandbox, load your code, start the runtime, run your setup. That first request is slow.

| Runtime | Typical cold start |
| --- | --- |
| Python, Node.js, Go | About 100 to 500 ms |
| Java, .NET | Up to several seconds without special features |

A **warm** copy answers in milliseconds, since it is reused for a while. How to reduce the pain:

- Keep the package small and load little at the start.
- Create clients **outside** the handler, so that warm calls reuse them.
- Pay for **provisioned concurrency**, which keeps some copies warm.
- Do not use it where every request must be fast.

Cold starts hurt the **p99**, not the average. And each jump in traffic causes more of them.

## Limits to know

Exact numbers change, so treat these as typical for AWS Lambda:

| Limit | Value | So |
| --- | --- | --- |
| Running time | 15 minutes | No long video encoding |
| Memory | Up to about 10 GB | More memory also brings more CPU |
| Request body | About 6 MB | Upload through [presigned URLs](../databases-and-storage/object-and-blob-storage.md) |
| Local disk | Temporary | Store nothing there |
| Copies at once | 1,000 per region by default | Can be raised, and is shared by all your functions |

There are no long-lived connections inside a function. For WebSockets, a managed gateway holds the connections.

## The database connection problem

Each copy opens its own connection. 1,000 copies mean 1,000 connections, and PostgreSQL is uncomfortable with a few hundred. Solutions:

- A **pooler** between them (RDS Proxy, PgBouncer, or the pooled address of a serverless Postgres such as Neon).
- A database with an HTTP interface, such as DynamoDB.
- A cap on the number of copies, with a queue in front.

## Comparing the options

| | Virtual machines | Containers | Functions |
| --- | --- | --- | --- |
| You manage | OS and up | The image and up | Only the code |
| Scaling | Minutes | Seconds | Almost at once |
| Scales to zero | No | On some platforms | Yes |
| You pay for | Time switched on | Time reserved | **Time used** |
| Long tasks | Yes | Yes | No |
| Steady high load | Cheap | Cheap | **Expensive** |
| Tied to a vendor | Little | Little | More |

**A cost sketch** with round example prices: a function costs about USD 0.20 per million calls plus USD 0.0000167 per GB-second. For 1 million calls a month, 200 ms each at 0.5 GB: 100,000 GB-seconds, or about USD 1.67, plus 0.20. Under **USD 2**. For 1 billion calls it is about USD 1,870, and a few containers would cost far less.

## When to use it

- **Good:** glue between services, file processing, webhooks, scheduled jobs, small or very uneven traffic, prototypes.
- **Poor:** steady heavy traffic, strict latency, long jobs, large models in memory, many open connections.

Events can arrive **twice**, and failed calls are retried. So make handlers idempotent and add a dead-letter queue ([Delivery Semantics and Reliability](../queues-and-stream-processing/delivery-semantics-and-reliability.md)). Beware of **loops**: a function that writes to the same bucket that triggers it will call itself forever, and you will pay for it.

For several steps, do not let functions call each other and wait, as you pay for the waiting. Use a queue or a workflow service.

## Key facts

- FaaS runs a function for each event and scales from zero to thousands of copies.
- You pay for the time used, not for idle servers.
- A cold start is the delay of creating a new copy before it can handle a request.
- Copies needed is about requests per second times seconds per request.
- Functions suit short, uneven, event-driven work.
- Many copies can exhaust database connections, so use a pooler.
- Handlers should be idempotent, because events may be delivered more than once.

## Commonly confused

- **Serverless vs no servers:** Servers exist, but the provider runs and scales them.
- **Serverless vs FaaS:** FaaS is one kind of serverless. Managed databases and storage can be serverless too.
- **Cold start vs slow function:** A cold start happens before your code runs. A slow function is slow every time.
- **Concurrency vs throughput:** Concurrency is how many run at once. Throughput is how many finish per second.

## Prerequisites

- [Stateless Compute and Scaling](./stateless-compute-and-scaling.md)
- [Containers and Orchestration](./containers-and-orchestration.md)
- [Message Queues and Pub/Sub](../queues-and-stream-processing/message-queues-and-pubsub.md)
