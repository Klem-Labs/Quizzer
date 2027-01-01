---
title: Full-Text Search and Inverted Indexes
subject: system-design
topic: search
source: "Designing Data-Intensive Applications (Kleppmann)"
source_pages: [99, 107, 219, 220, 221, 222]
printed_pages: ["77", "85", "197", "198", "199", "200"]
status: in_review
---

# Full-Text Search and Inverted Indexes

> **Interview focus:** Why `LIKE '%shoes%'` does not work at scale, how an **inverted index** does, and how the search index stays in sync with the database.

To find "deadlock" in a textbook, you do not read every page. You turn to the **index at the back**, which lists the word and its pages. A search engine does exactly this, for every word.

## Why not SQL `LIKE`?

`WHERE title LIKE '%shoes%'` starts with a wildcard, so a normal B-tree cannot help and the database reads **every row**. It also misses "shoe", has no idea which result is best, and fails on typos.

**[Added]** For small needs, PostgreSQL has real full-text search built in (`tsvector` with a GIN index). Start there before adding Elasticsearch.

## The inverted index

A normal index goes from document to words. An **inverted** index goes from **word to documents**.

![Three documents pass through an analyzer and become a table of terms and document lists](./assets/inverted-index.svg)

- **Term:** a word after clean-up.
- **Postings list:** the sorted IDs of the documents containing it. **[Added]** It also stores how often and at which positions, so that phrases like "red shoe" can be checked.

**A search for `red shoes`** gets the lists for `red` = [2] and `shoe` = [1, 2]. For AND, **intersect** them: [2]. For OR, merge them: [1, 2]. Since the lists are sorted, one pass through both is enough.

## From text to terms

**[Added]** The **analyzer** runs on documents when indexing, and on the query when searching. Both must use the **same** one.

| Step | Example |
| --- | --- |
| Tokenize | "Running Shoes!" becomes `Running`, `Shoes` |
| Lowercase | `running`, `shoes` |
| Remove stop words (optional) | drops "the", "of" |
| Stem | `run`, `shoe` |
| Synonyms | `sneaker` also matches `shoe` |

**Stemming** chops endings by rule, so it is fast but sometimes odd ("university" becomes "univers"). **Lemmatization** uses a dictionary, so it is better but slower.

## Ranking

**[Added]** A query may match a million documents. Which ten come first?

**TF-IDF** combines two simple ideas:

- **Term frequency:** a page that says "deadlock" ten times is more about deadlocks.
- **Inverse document frequency:** a **rare** word tells you more than a common one. "Deadlock" matters, "system" hardly does.

**BM25** is the improved version and the default in Lucene. It adds:

- **Saturation:** the 20th mention adds much less than the 2nd, so stuffing keywords does not work.
- **Length normalization:** one mention in a short title counts more than one in a long book.

Real products then mix in other signals: popularity, freshness, stock, location.

## Inside Lucene and Elasticsearch

Lucene is the library. Elasticsearch, OpenSearch and Solr build a distributed service around it.

- The index consists of **segments** that never change, much like SSTables in an [LSM-tree](../databases-and-storage/storage-engines-and-indexing.md). New documents form new segments, and a background merge combines them.
- **[Added]** A document can be found only after the next **refresh**, by default about 1 second. So Elasticsearch is **near real time**.
- **[Added]** An update marks the old version as deleted and adds a new one.

**Typos:** Lucene keeps its dictionary in a structure similar to a trie, and can quickly find all words within a given **edit distance**. "shose" to "shoes" is a small distance, so it still matches.

## Scaling it

Split documents over shards, where each shard is a complete small index (a **local index**, see [Sharding and Partitioning](../distributed-data/sharding-and-partitioning.md)). A query goes to **every** shard, each returns its top 10, and a coordinator merges them: **scatter/gather**. Replicas add read capacity.

**[Added]** **Deep paging is expensive.** For results 10,001 to 10,010, every shard must produce its top 10,010. Use a cursor (`search_after`) instead of large offsets.

## Search by meaning

**[Added]** Keyword search fails when words differ: "cheap flights" does not match "low-cost airfare". **Embeddings** turn text into a list of numbers, so that similar meanings lie close together. You then look for the **nearest neighbours**, using an approximate index such as **HNSW** because comparing with everything is too slow.

| | Keyword (BM25) | Vector |
| --- | --- | --- |
| Strong at | Exact names, codes, rare words | Meaning, paraphrases, questions |
| Weak at | Synonyms | Product code `XJ-204` |
| Explains itself | Yes, you see the matched words | Hardly |

**Hybrid search** runs both and merges the two rankings, often with **reciprocal rank fusion**: each document scores $\sum 1/(60 + \text{rank})$. This is also the retrieval step in many AI assistants (**RAG**).

## Keep it in sync

The database is the source of truth. The search index is a **copy made for searching**. Feed it with [CDC](../queues-and-stream-processing/stream-processing-and-cdc.md) or an outbox. Never write to both from your code. You should be able to **rebuild** the index at any time: build a new one beside the old, then switch an alias.

## Key facts

- An inverted index maps each term to the list of documents that contain it.
- The analyzer must process documents and queries in the same way.
- TF-IDF rewards terms that are frequent in a document but rare overall.
- BM25 adds saturation and length normalization.
- Lucene segments are immutable and merged in the background.
- A search over shards is scatter/gather, so the slowest shard sets the latency.
- Hybrid search combines keyword and vector results.

## Commonly confused

- **Inverted vs forward index:** An inverted index goes from term to documents. A forward index goes from document to terms.
- **Stemming vs lemmatization:** Stemming cuts endings by rule. Lemmatization finds the dictionary form.
- **Recall vs precision:** Recall is how many of the relevant documents you found. Precision is how many of those you returned are relevant.
- **Lucene vs Elasticsearch:** Lucene is a single-machine library. Elasticsearch is a distributed service built on it.

## Prerequisites

- [Storage Engines and Indexing](../databases-and-storage/storage-engines-and-indexing.md)
- [Sharding and Partitioning](../distributed-data/sharding-and-partitioning.md)
- [Stream Processing and Change Data Capture](../queues-and-stream-processing/stream-processing-and-cdc.md)
