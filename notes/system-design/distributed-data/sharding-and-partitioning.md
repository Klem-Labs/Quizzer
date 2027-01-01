---
title: Sharding and Partitioning
subject: system-design
topic: distributed-data
source: "System Design Interview (Alex Xu); Designing Data-Intensive Applications (Kleppmann)"
source_pages: ["SDI 35", "SDI 36", "SDI 37", "SDI 38", "SDI 39", "DDIA 213", "DDIA 214", "DDIA 215", "DDIA 216", "DDIA 217", "DDIA 218", "DDIA 219", "DDIA 220", "DDIA 221", "DDIA 222", "DDIA 223", "DDIA 224", "DDIA 225", "DDIA 226", "DDIA 227", "DDIA 228", "DDIA 229", "DDIA 230"]
printed_pages: ["191", "192", "193", "194", "195", "196", "197", "198", "199", "200", "201", "202", "203", "204", "205", "206", "207", "208"]
status: in_review
---

# Sharding and Partitioning

> **Interview focus:** "What is your shard key, and why?" Then: hot keys, queries that do not include the shard key, and how you add a node without moving everything.

One librarian cannot run a library of ten million books. So split it: A to F in one hall, G to M in the next. That is **sharding** (also **partitioning**): each record lives in exactly one partition, and each partition lives on some node.

You shard when **data or writes** outgrow one machine. Not earlier, because it makes everything harder. First try indexes, a cache, read replicas and a bigger machine.

Sharding is normally combined with [Replication](./replication.md): each partition has its own leader and followers, and one machine leads some partitions while following others.

## How to split

| | By key range | By hash of key |
| --- | --- | --- |
| Like | Encyclopedia volumes | Dealing cards evenly |
| Range queries | **Efficient** | Must ask every partition |
| Even spread | Depends on the data | Good |
| Typical hot spot | "Today" when the key is a timestamp | One very popular key |
| Used by | HBase, Bigtable | Cassandra, DynamoDB |

**The timestamp trap:** with range partitioning on time, all of today's writes land on one partition. Put something else first, such as `(sensor_id, time)`.

**The compound key** gives you the best of both, and is a great interview answer. In Cassandra, the **first part** is hashed to choose the partition and the rest **sorts** the rows inside it. With `(user_id, created_at)`, one user's posts are together and in time order.

## Choosing a shard key

**[Added]** Check four things:

1. **High cardinality:** many different values. `country` is a poor key, `user_id` is a good one.
2. **Even load:** no value takes a large share.
3. **In most queries:** so that a query goes to one shard.
4. **Stable:** changing the key means moving the row.

| System | Good key | Why |
| --- | --- | --- |
| Chat | `chat_id` | A conversation is read together |
| URL shortener | `short_code` | Every lookup has it |
| Orders | `customer_id` | "My orders" touches one shard |
| Multi-tenant SaaS | `tenant_id` | Customers stay separate, but watch for giants |

## Hot spots

Hashing spreads **different** keys. It cannot split **one** key. A celebrity with 100 million followers still overloads a single partition.

- **Split the hot key:** add a random suffix, `celebrity#00` to `celebrity#99`. Writes spread over 100 keys, but reads must collect all 100. Do it only for the few hot keys.
- **Cache it** if the load is mainly reads.
- **Isolate it:** give a giant customer their own shard.

## Secondary indexes

You sharded cars by ID. Now someone searches for **red** cars.

![A local index must ask every partition, while a global index asks just one](./assets/secondary-indexes.svg)

| | Local index (by document) | Global index (by term) |
| --- | --- | --- |
| Covers | Only its own partition | All partitions |
| Write | One partition | Several partitions |
| Read | **Scatter/gather**: ask everyone, then merge | One partition |
| Problem | The slowest partition sets the latency | Updates are usually asynchronous, so it may lag |
| Used by | MongoDB, Elasticsearch, Cassandra | DynamoDB global indexes |

**[Added]** Why scatter/gather hurts: if each of 100 partitions is slow 1% of the time, a query that needs all of them is slow $1 - 0.99^{100} \approx 63\%$ of the time.

## Rebalancing

When you add a node, some data must move. The aim: a fair load, no downtime, and **as little movement as possible**.

**Never use `hash(key) % N`.** Going from 10 to 11 nodes changes the home of almost every key.

| Strategy | How | Trade-off |
| --- | --- | --- |
| **Fixed number of partitions** | Create, say, 1,000 partitions for 10 nodes. A new node takes a few from each | Simple, but you must guess the number in advance |
| **Dynamic** | Split a partition when it is too big, merge when small | Adapts to the data. An empty database starts with one partition |
| **Proportional to nodes** | A fixed number of partitions per node | Partition size stays steady as you add nodes |

[Consistent hashing](./consistent-hashing.md) solves the same problem for caches and some databases.

Full automation is risky: a slow node looks dead, the system starts moving its data, and the extra load makes things worse. Many teams let the system **suggest** and a person **approve**.

## Finding the right node

1. Ask any node, and it forwards the request.
2. Use a **routing tier** that knows the map.
3. Let the client know the map.

The map itself is often kept in a coordination service such as **ZooKeeper**, which notifies routers when it changes. Cassandra nodes share it by **gossip** instead.

## What you give up

- **Joins** across shards. You join in the application, or duplicate data.
- **Transactions** across shards. Possible, but slow ([two-phase commit](../distributed-systems-and-building-blocks/consensus-and-coordination.md)). Choose a key that keeps related rows together.
- **Unique constraints** and auto-increment IDs across shards ([Unique ID Generator](../distributed-systems-and-building-blocks/unique-id-generator.md)).
- **Simplicity**: backups, schema changes and debugging, times the number of shards.

## Key facts

- Sharding splits data so that each record belongs to exactly one partition.
- Range partitioning supports range scans but risks hot spots. Hash partitioning spreads load but loses key order.
- A compound key hashes the first part and sorts by the rest.
- A good shard key has many values, spreads load and appears in most queries.
- Hashing cannot fix one extremely popular key.
- A local index is cheap to write and expensive to read. A global index is the opposite.
- `hash(key) % N` moves almost every key when N changes.

## Commonly confused

- **Sharding vs replication:** Sharding divides data to scale writes and storage. Replication copies data for availability and reads.
- **Horizontal vs vertical partitioning:** Horizontal splits rows. Vertical splits columns or features into separate tables.
- **Partition vs network partition:** A data partition is a planned piece of the dataset. A network partition is a broken connection between nodes.
- **Local vs global index:** A local index covers its own shard. A global index covers all shards and is itself sharded.

## Prerequisites

- [Replication](./replication.md)
- [Storage Engines and Indexing](../databases-and-storage/storage-engines-and-indexing.md)
