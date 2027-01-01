---
title: Batch Processing
subject: system-design
topic: databases-and-storage
source: "Designing Data-Intensive Applications (Kleppmann)"
source_pages: [399, 404, 405, 407, 408, 409, 410, 411, 412, 413, 414, 415, 416, 417, 418, 419, 420, 421, 422, 423, 424, 429, 430, 431, 432, 438, 439, 440]
printed_pages: ["377", "382", "383", "385", "386", "387", "388", "389", "390", "391", "392", "393", "394", "395", "396", "397", "398", "399", "400", "401", "402", "407", "408", "409", "410", "416", "417", "418"]
status: in_review
---

# Batch Processing

> **Interview focus:** Explaining MapReduce with a simple example, what the **shuffle** is, how big joins work, and why Spark replaced it. Also: when is a nightly job good enough?

Counting votes in a country: each polling booth counts its own ballots, then totals for each candidate are brought together and added. No ballot box travels to the capital. **Move the computation to the data, then combine small results.** That is batch processing.

## Three kinds of systems

| | Service (online) | Batch (offline) | Stream (near real time) |
| --- | --- | --- | --- |
| Input | A request | A fixed, large dataset | Endless events |
| Measured by | Response time | Throughput, job time | Delay behind live |
| Example | Load a page | Nightly recommendations | Fraud alerts |

Streams are covered in [Stream Processing and Change Data Capture](../queues-and-stream-processing/stream-processing-and-cdc.md).

## Start with Unix

```bash
cat access.log | awk '{print $7}' | sort | uniq -c | sort -rn | head -n 5
```

This finds the five most requested URLs. Small tools, each doing one thing, joined by a common interface. MapReduce is the same idea across thousands of machines: a **distributed filesystem** replaces the pipe.

## The distributed filesystem

**HDFS** (modelled on Google's GFS) joins the disks of ordinary machines into one filesystem. Files are split into large blocks, each block is stored on several machines, and a central **NameNode** remembers where they are. The scheduler tries to run each task **on a machine that already holds its block**.

**[Added]** Cloud systems usually keep the data in [object storage](./object-and-blob-storage.md) instead. Networks are fast enough now, and you can scale storage and computing separately.

## MapReduce

You write two functions. The framework does the rest.

![Three mappers emit words, the shuffle groups them by key, and two reducers add them up](./assets/mapreduce.svg)

1. **Map:** read one record, output key-value pairs: `("cat", 1)`.
2. **Shuffle:** split the pairs by `hash(key)`, sort them, and copy them to the reducers. All pairs with the same key end up **together**.
3. **Reduce:** get one key with all its values, and output a result: `("cat", 2)`.

The shuffle is the expensive part, because it moves data across the network. **[Added]** A **combiner** adds up counts on the mapper first, so less has to travel.

**If a task dies,** the framework runs it again on another machine. That is safe because inputs never change and the output of a failed task is thrown away.

## Joining big datasets

Task: join 10 TB of click events with a user table. Calling the user database for every click would be slow and would crush it. So first copy the user table into the filesystem. Then:

| Join | How | Use when |
| --- | --- | --- |
| **Sort-merge** (reduce side) | Both inputs send records by user ID, and they meet in the reducer | Always works. Costs a full shuffle |
| **Broadcast hash** (map side) | Load the small table into memory in every mapper | One side is **small** |
| **Partitioned hash** (map side) | Both sides are already split by the same key | Inputs were prepared that way |

**Skew:** if one celebrity has 30% of the events, one reducer gets 30% of the work, and the whole job waits for it. Spread the hot key over several reducers, and copy the matching rows to each of them.

## After MapReduce: Spark and Flink

MapReduce writes every intermediate result to replicated disk, and a workflow may chain 50 jobs. **Dataflow engines** (Spark, Flink, Tez) treat the whole workflow as **one job**:

| | MapReduce | Spark or Flink |
| --- | --- | --- |
| Steps | Strictly map, then reduce | Any graph of operators |
| Between steps | Written to the distributed filesystem | Memory or local disk |
| Sorting | Always | Only where needed |
| After a failure | Rerun the task from saved files | Recompute lost pieces, or restore a checkpoint |
| Speed | Slow | Usually much faster |

Most people now write SQL or DataFrame code, and an optimizer chooses the joins.

## What comes out

- Search indexes, recommendation tables, ML features, reports.
- To serve results to users, do **not** write rows one by one into the live database. Build the files in the batch job, then load them in bulk and switch over. If the output is bad, switch back.

**Immutable input plus replaceable output** makes mistakes cheap: fix the bug, run again.

## When batch is enough

**[Added]** Ask how fresh the result must be. Daily billing, reports and model training are fine with batch: it is simpler, cheaper, and easy to rerun. Choose streaming when minutes matter.

## Key facts

- Batch jobs process a fixed, large input and are measured by throughput.
- MapReduce has three phases: map, shuffle and reduce.
- The shuffle sorts and groups data by key, and it is usually the costliest step.
- A broadcast hash join works when one input fits in memory.
- Skewed keys make one reducer slow and hold up the whole job.
- Failed tasks can be rerun safely because inputs are immutable.
- Spark and Flink avoid writing each intermediate result to the distributed filesystem.

## Commonly confused

- **Batch vs stream processing:** Batch has a fixed input with an end. A stream never ends.
- **Map-side vs reduce-side join:** A map-side join avoids the shuffle but needs small or prepared inputs. A reduce-side join works on anything.
- **Shuffle vs random shuffling:** The MapReduce shuffle is an orderly sort and regroup by key. Nothing about it is random.
- **HDFS vs object storage:** HDFS runs on the computing machines and allows local reads. Object storage is a separate service reached over the network.

## Prerequisites

- [OLAP and Data Warehousing](./olap-and-data-warehousing.md)
- [SQL Joins](../../dbms/sql/joins.md)
