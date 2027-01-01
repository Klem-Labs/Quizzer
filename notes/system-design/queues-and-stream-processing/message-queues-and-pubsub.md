---
title: Message Queues and Pub/Sub
subject: system-design
topic: queues-and-stream-processing
source: "System Design Interview (Alex Xu); Designing Data-Intensive Applications (Kleppmann)"
source_pages: ["SDI 32", "SDI 33", "SDI 186", "SDI 187", "SDI 188", "SDI 189", "DDIA 155", "DDIA 449", "DDIA 450", "DDIA 451", "DDIA 452", "DDIA 453", "DDIA 454", "DDIA 455", "DDIA 456", "DDIA 457", "DDIA 458"]
printed_pages: ["133", "427", "428", "429", "430", "431", "432", "433", "434", "435", "436"]
status: in_review
---

# Message Queues and Pub/Sub

> **Interview focus:** Why put a queue here at all? And queue or log: RabbitMQ, SQS or Kafka? Expect consumer groups, offsets and ordering as follow-ups.

In a busy restaurant, the waiter does not stand in the kitchen until your food is cooked. They pin the order on a rail and go back to the tables. Cooks take orders when they are free. The rail is a **message queue**.

## Why use one

- **Decoupling:** the producer does not know or care who consumes, or whether they are up right now.
- **Absorbing bursts:** 10,000 uploads arrive in a minute, and workers finish them over ten. The queue grows, and nothing crashes.
- **Scaling separately:** is the queue getting longer? Add workers. Empty? Remove some.
- **Retries:** if a worker crashes, the message is delivered again.
- **Faster replies:** the user gets "we are processing your photo" at once.

The price: results arrive **later**, there is one more system to run, and debugging crosses several services. If the user needs the answer **now**, call the service directly ([RPC, gRPC and GraphQL](../apis-and-communication/rpc-grpc-and-graphql.md)).

**[Added]** **Sizing it:** arrivals 500 per second, one worker takes 200 ms, so it handles 5 per second. You need at least 100 workers. With 120 workers, a backlog of 60,000 messages clears in $60{,}000 / (600 - 500) = 600$ seconds.

## Two delivery patterns

| | Work queue | Publish/subscribe |
| --- | --- | --- |
| Each message goes to | **One** of the workers | **Every** subscriber |
| Purpose | Share the work | Tell everyone interested |
| Example | Resize this image | "Order placed": email, stock and analytics all react |

You can combine them: each **group** gets every message, and inside a group one worker handles it.

## Two kinds of broker

![A message queue deletes finished messages, while a partitioned log keeps them and each group stores its offset](./assets/queue-vs-log.svg)

**A traditional broker** (RabbitMQ, SQS) works like a to-do list. It hands out a message, waits for an **acknowledgement** (ack), and deletes it. No ack in time? It gives the message to another worker.

**A log-based broker** (Kafka) works like a diary. Producers append to the end. Reading deletes nothing. Every consumer just remembers the page it has reached, its **offset**.

- A **topic** is split into **partitions**, spread over machines. That is how it scales.
- Messages with the same **key** go to the same partition, so they stay **in order**. There is no order across partitions.
- In a **consumer group**, each partition belongs to one consumer. So with 12 partitions, a 13th consumer sits idle.
- Old messages are deleted after a **retention** time, such as 7 days, whether they were read or not.
- **Replay:** set the offset back and process everything again. Perfect after a bug, or for a new service that needs the history.

| | Traditional broker | Log-based broker |
| --- | --- | --- |
| After processing | Message deleted | Message stays |
| Parallelism | Per message | Per **partition** |
| Order | Can break when messages are redelivered | Kept within a partition |
| One slow message | Others continue | Holds up its partition |
| New subscriber | Only sees new messages | Can read old ones |
| Best for | Slow, independent tasks | High volume, ordering, replay |

Why redelivery breaks order: worker 2 crashes on m3 while worker 1 handles m4. Then m3 is redelivered, and is processed **after** m4.

## Which product

**[Added]**

| | RabbitMQ | Amazon SQS | Apache Kafka |
| --- | --- | --- | --- |
| Model | Queue with flexible routing | Managed queue | Partitioned log |
| You run it? | Yes, or managed | No | Yes, or managed |
| Throughput | Tens of thousands per second | Very high (standard queues) | Millions per second |
| Order | Per queue, until redelivery | Only FIFO queues | Per partition |
| Replay | No (classic queues) | No | **Yes** |
| Choose for | Job queues, routing rules | Simple jobs on AWS | Event streams, CDC, analytics |

In interviews: "SQS or RabbitMQ for background jobs, Kafka when several systems need the same events or a replay."

## When consumers are too slow

There are three choices: **drop** messages, **buffer** them, or slow the producer down (**backpressure**).

Watch **consumer lag**, the distance between the newest message and the consumer. A log on disk gives you time: a 6 TB disk filled at 150 MB/s takes about 11 hours, and real rates are lower, so usually days. If a consumer falls behind the retention limit, it **loses messages**.

One slow consumer in Kafka does not hurt the others. That makes it safe to attach an experimental one to live data.

## Good habits

- Keep messages small. Put the file in [object storage](../databases-and-storage/object-and-blob-storage.md) and send its key.
- Give each type of work its own queue, so a broken email provider does not delay SMS.
- Evolve message formats carefully, since old and new consumers run together ([Encoding and Schema Evolution](../apis-and-communication/encoding-and-schema-evolution.md)).
- Assume a message **can arrive twice** ([Delivery Semantics and Reliability](./delivery-semantics-and-reliability.md)).

## Key facts

- A queue decouples producers and consumers, absorbs bursts and lets each side scale alone.
- In a work queue one consumer gets each message. In publish/subscribe every subscriber gets it.
- Traditional brokers delete messages after an acknowledgement. Logs keep them until retention ends.
- In Kafka, order is guaranteed only within a partition.
- A consumer group can use at most as many active consumers as there are partitions.
- An offset is a consumer's position in a partition. Moving it back replays messages.
- Consumer lag is the key metric to watch.

## Commonly confused

- **Queue vs topic:** A queue message is handled by one consumer. A topic message reaches every subscribing group.
- **Acknowledgement vs offset:** An acknowledgement confirms one message. An offset confirms everything up to a point.
- **Partition vs replica (Kafka):** Partitions split the data for scale. Replicas copy each partition for safety.
- **Kafka vs a database:** Kafka is read in order from a position. It has no general queries by field.

## Prerequisites

- [Scaling from Zero to Millions of Users](../system-design-foundations/scaling-zero-to-millions.md)
- [Encoding and Schema Evolution](../apis-and-communication/encoding-and-schema-evolution.md)
- [Sharding and Partitioning](../distributed-data/sharding-and-partitioning.md)
