---
title: Choosing a Database
subject: system-design
topic: databases-and-storage
source: "System Design Interview (Alex Xu); Designing Data-Intensive Applications (Kleppmann)"
source_pages: ["SDI 11", "SDI 12", "DDIA 50", "DDIA 51", "DDIA 54", "DDIA 55", "DDIA 60", "DDIA 61", "DDIA 62", "DDIA 63", "DDIA 70", "DDIA 71", "DDIA 72", "DDIA 73", "DDIA 74", "DDIA 77", "DDIA 78", "DDIA 79", "DDIA 84"]
printed_pages: ["28", "29", "32", "33", "38", "39", "40", "41", "48", "49", "50", "51", "52", "55", "56", "57", "62"]
status: in_review
---

# Choosing a Database

> **Interview focus:** Going from **access patterns** to a database, with reasons. "NoSQL because it scales" is the answer that loses marks.

You would not carry soup in a net. Databases are containers shaped for particular data and questions. So do not ask "which database is best?" Ask: **what will I read, by what key, how often, and how correct must it be?**

## The families

| Family | Data looks like | Great at | Poor at | Examples |
| --- | --- | --- | --- | --- |
| **Relational** | Tables linked by keys | Joins, transactions, unknown future queries | Very high write scale without sharding | PostgreSQL, MySQL |
| **Document** | Nested JSON | Loading a whole object at once, varied fields | Many-to-many links | MongoDB, CouchDB |
| **Key-value** | Key to opaque value | Huge, simple lookups | Any query not by key | Redis, DynamoDB |
| **Wide-column** | Rows grouped by partition key, sorted inside | Massive writes, "latest N for X" | Ad-hoc queries, joins | Cassandra, HBase |
| **Graph** | Nodes and edges | Friends of friends, fraud rings | Bulk scans | Neo4j |
| **Time-series** **[Added]** | (time, tags, value) | Metrics, sensors, fast rollups | Updating old points | InfluxDB, TimescaleDB |
| **Search** **[Added]** | Inverted index | Text search, ranking, facets | Being the source of truth | Elasticsearch |
| **Vector** **[Added]** | Lists of numbers (embeddings) | "Find similar": semantic search, recommendations | Exact filters alone | pgvector, Milvus |

## Start with relational

For most applications a relational database is the right first choice. It is mature, joins let you answer questions you did not plan for, and [transactions](../../dbms/transactions/transaction-basics.md) keep money and stock correct. Move away for a **reason**: very low latency needs, no fixed structure, or data too large for one machine.

> **[Added]** "Relational databases do not scale" is out of date. Replicas and a cache carry most products, and distributed SQL systems such as Spanner and CockroachDB shard for you.

## Relational or document

Take a CV. One person has several jobs, degrees and contacts. Objects in code look like this tree, but a relational database splits it into several tables. That gap between objects and tables is the **object-relational mismatch**.

```json
{
  "user_id": 251,
  "name": "Asha Rao",
  "positions": [{ "title": "Engineer", "org_id": 91 }],
  "education": [{ "school": "NIT Trichy", "end": 2024 }]
}
```

- **Tree-shaped data, loaded whole:** a document fits well. One read gets it all (**locality**).
- **Things that refer to each other** (people, companies, recommendations): relational fits well. Store `org_id` once, and a renamed company changes in one place. That is the idea behind [normalization](../../dbms/normalization/normalization-and-anomalies.md).

| | Document | Relational |
| --- | --- | --- |
| Schema | **Schema-on-read**: the code interprets it | **Schema-on-write**: the database enforces it |
| One-to-many | Natural | Join |
| Many-to-many | Awkward | Natural |
| Small update to a big object | Often rewrites the whole document | Touches one row |
| Good sign | You usually need the entire object | You query the parts in different ways |

"Schemaless" is misleading. There is always a schema. The question is whether the database or your code checks it.

The two are converging: PostgreSQL stores and indexes JSON, and MongoDB has joins (the `lookup` stage) and multi-document transactions **[Added]**. "PostgreSQL with a JSONB column" is often a sensible middle.

## Graph databases

When **everything can link to everything**, use a graph. A **property graph** has vertices and edges, and both carry properties. "People born in the US who now live in Europe" is three lines in Cypher:

```cypher
MATCH (p)-[:BORN_IN]->()-[:WITHIN*0..]->(:Location {name: 'United States'}),
      (p)-[:LIVES_IN]->()-[:WITHIN*0..]->(:Location {name: 'Europe'})
RETURN p.name
```

`WITHIN*0..` means "follow this edge any number of times". In SQL, that needs a recursive query that is much longer.

| Language | For | In one line |
| --- | --- | --- |
| **Cypher** | Property graphs | Draw the pattern with arrows |
| **SPARQL** | Triple stores (RDF) | Data is (subject, predicate, object) |
| **Datalog** | Datomic and research | Build small rules, then combine them |

Interviewers rarely ask for the syntax. Know **when** a graph wins: an unknown or large number of hops.

## Wide-column: design from the query

**[Added]** In Cassandra, you design one table **per query**. For "last 50 messages in a chat":

```sql
CREATE TABLE messages (
  chat_id    bigint,
  message_id bigint,
  sender_id  bigint,
  body       text,
  PRIMARY KEY ((chat_id), message_id)
) WITH CLUSTERING ORDER BY (message_id DESC);
```

`chat_id` chooses the node. `message_id` keeps rows sorted inside it. One node, one short read. But "all messages by one sender" now needs a second table.

## Pick quickly

**[Added]**

| The problem says | Start with |
| --- | --- |
| Payments, orders, bookings | Relational |
| Sessions, carts, counters | Key-value |
| Chat history, activity logs, billions of writes | Wide-column |
| Product catalogue with varied attributes | Document, or relational with JSON |
| Who follows whom, simple | Relational or key-value |
| Six degrees of separation, fraud rings | Graph |
| Server metrics | Time-series |
| "Search products" | Relational plus a search index |

Real systems use several (**polyglot persistence**). Each extra store is one more thing to run, back up and keep in sync, so add them one at a time.

## Key facts

- Choose a database from access patterns, consistency needs and scale, not from fashion.
- Relational databases are the sensible default, with joins and transactions.
- Document databases suit self-contained trees that are loaded whole.
- Graph databases suit many-to-many data with queries of unknown depth.
- Wide-column stores are modelled per query, with a partition key and a sort order.
- Schema-on-read means the application interprets structure. Schema-on-write means the database enforces it.
- Search and vector stores usually sit beside a source-of-truth database.

## Commonly confused

- **NoSQL vs "no transactions":** NoSQL describes the data model family. Some NoSQL databases do offer transactions.
- **Schema-on-read vs schemaless:** The structure always exists. Schema-on-read only moves the check into application code.
- **Wide-column vs column-oriented:** Cassandra is wide-column and stores rows by partition. Parquet is column-oriented and stores each column together for analytics.
- **Normalization vs denormalization:** Normalization stores a fact once. Denormalization copies it to make reads faster.

## Prerequisites

- [Architecture Trade-offs](../system-design-foundations/architecture-tradeoffs.md)
- [Database Concepts](../../dbms/database-fundamentals/database-concepts.md)
- [Normalization and Anomalies](../../dbms/normalization/normalization-and-anomalies.md)
