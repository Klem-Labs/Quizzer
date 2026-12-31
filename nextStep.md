Create a complete, well-organized, human-friendly set of **System Design** study notes inside Quizzer under `notes/system-design/`, following the exact conventions used by `notes/os/`, `notes/dbms/`, and `notes/cn/` (read `AGENTS.md` first, plus one sample note each from `notes/os/`, `notes/dbms/`, and `notes/cn/` to match tone and formatting).

### 1. Sources & Citation Honesty Rules
Use the two local reference PDFs in `referances/` 
- **SDI** — `referances/System Design Interview – An insiders guide, Second Edition.pdf` (312 pp., Alex Xu Vol. 1, Ch 1–16)
- **DDIA** — `referances/Designing Data Intensive Applications.pdf` (491 pp., Martin Kleppmann, 1st Edition Early Release, **Chapters 1–11 complete**; Ch 12 *The Future of Data Systems* is not included)

Strict honesty rules:
- Only cite `source_pages` that you actually checked in those PDFs. Never invent page numbers for omitted material.
- For high-ROI topics that are thin or missing in both PDFs, include concise, interview-ready explanations and mark them clearly with `**[Added]**`. If a PDF contains an outdated or imprecise claim, mark the fix with `**[Corrected]**`.
- Use `source` values consistently (e.g., `"System Design Interview (Alex Xu)"`, `"Designing Data-Intensive Applications (Kleppmann)"`, both when combined, or `"supplemental"` when purely `**[Added]**`).

### 2. Writing Style (Human-Friendly, Revision-First)
- Write like a sharp senior engineer explaining concepts to a student preparing for placements and SDE interviews—clear intuition *before* jargon, concrete everyday analogies, short paragraphs, bold key terms, and crisp comparison tables ("when to use X vs Y").
- Open every note with a short `> **Interview focus:** ...` callout stating what interviewers actually test here.
- Include realistic trade-offs, failure modes, and quick mental math where useful—never dry textbook walls of text.
- **Avoid duplicating basics already covered in Quizzer:** cross-link to existing notes under `../../os/`, `../../dbms/`, and `../../cn/` (e.g., HTTP, DNS, TCP/UDP, TLS, SQL/normalization, B+/B-trees, locks/2PL, OS threads/concurrency) and focus System Design notes on **scale, reliability, and architectural trade-offs**.
- **Case studies must cross-link back to component notes** instead of re-explaining caching, load balancers, queues, CDNs, object storage, consensus, or WebSockets from scratch.

### 3. Required Repo Format & Diagrams
- Create `notes/system-design/_subject.json` with ordered `topics` and ordered `notes` arrays (lowercase kebab-case slugs, no `.md` extension).
- Every note at `notes/system-design/<topic>/<concept>.md` must follow Quizzer's exact schema (parsed by `scripts/lib/markdown-notes.ts`):
  - YAML frontmatter: `title`, `subject: system-design`, `topic`, `source`, `source_pages: [...]`, `printed_pages: [...]`, `status: in_review`
  - `# <Title>` heading matching frontmatter `title`
  - KaTeX math (`$...$` / `$$...$$`), fenced code blocks with language tags, Markdown tables for comparisons/timelines/trade-offs
  - Exact trailing sections (for Revision Card & DAG extraction):
    - `## Key facts` (concise, atomic bullet points)
    - `## Commonly confused` (bullets formatted as `- **Term A vs Term B:** clear distinction`)
    - `## Prerequisites` (relative Markdown links to earlier notes, e.g., `[Proxies and Load Balancers](../networking-and-traffic/proxies-and-load-balancers.md)`)
- For diagrams, author **original, clean, minimal SVG diagrams** in `notes/system-design/<topic>/assets/<diagram>.svg` referenced as `./assets/<diagram>.svg`:
  - Always include an explicit white background `<rect width="100%" height="100%" fill="#fff"/>` (Quizzer never CSS-inverts SVGs in dark mode).
  - Use clean boxes, generous padding, readable sans-serif labels, non-overlapping arrows, and a `<title>` tag.
  - Run `npm run assets:sync` after adding/updating SVGs. Never edit `public/content-assets/` directly.

### 4. Curriculum Organization (Components First → Case Studies)
Structure `notes/system-design/_subject.json` in three progressive parts so I can **learn and revise every reusable component in one place first**, then study **end-to-end designs** built from them:

#### Part A — Foundations & Mental Models
1. **`system-design-foundations`**
   - `scaling-zero-to-millions` (SDI Ch 1: single server → web/data split → scale-out map)
   - `reliability-scalability-maintainability` (DDIA Ch 1: hardware/software/human faults, load parameters, latency percentiles p50/p95/p99, operability/simplicity/evolvability, SLIs/SLOs/SLAs **[Added]**)
   - `architecture-tradeoffs` (**[Added]** + SDI Ch 1 + DDIA Ch 1/9: OLTP vs OLAP, monolith vs microservices, cloud vs self-hosted, single-node vs distributed, CAP/PACELC overview)
   - `back-of-the-envelope-estimation` (SDI Ch 2: powers of 2, latency numbers, QPS/storage/bandwidth walkthrough)
   - `interview-framework` (SDI Ch 3: 4-step interview structure, scoping, high-level design, deep dives, wrap-up)

#### Part B — Core System Design Components (One-Stop Revision)
2. **`networking-and-traffic`**
   - `dns-and-request-routing` (SDI Ch 1 + link to CN DNS/HTTP; GeoDNS, Anycast **[Added]**)
   - `proxies-and-load-balancers` (SDI Ch 1, DDIA Ch 4/6 brief: forward vs reverse proxy, L4 vs L7 load balancers, algorithms, health checks, SSL termination & API Gateway **[Added]**)
   - `cdn` (SDI Ch 1 & 14: edge PoPs, pull vs push CDN, cache keys/TTL, invalidation, dynamic acceleration, cost/trade-offs)

3. **`apis-and-communication`**
   - `rest-api-design` (DDIA Ch 4 + **[Added]**: resources, methods/status codes, idempotency keys, cursor vs offset pagination, versioning, rate-limit headers, webhooks, HTTP caching headers; link to CN HTTP)
   - `encoding-and-schema-evolution` (DDIA Ch 4: JSON/XML/binary, Thrift/Protobuf, Avro, forward/backward compatibility, dataflow through DBs/services/messages)
   - `rpc-grpc-and-graphql` (DDIA Ch 4: REST vs RPC/gRPC; plus GraphQL & federation basics **[Added]**)
   - `real-time-architecture` (SDI Ch 12 & 15 + **[Added]**: short polling, long polling, Server-Sent Events, WebSockets, WebRTC overview, connection scaling & stateful gateways)

4. **`caching`**
   - `caching-fundamentals-and-strategies` (SDI Ch 1, DDIA Ch 3 in-memory note: cache-aside, read-through, write-through, write-back, write-around, local vs distributed, Redis vs Memcached **[Added]**)
   - `cache-invalidation-and-failure-modes` (SDI Ch 1 + **[Added]**: eviction LRU/LFU/FIFO, TTL, consistency, thundering herd/stampede, cache penetration, cache avalanche, hot keys, Bloom filters)

5. **`databases-and-storage`**
   - `choosing-a-database` (SDI Ch 1, DDIA Ch 2: relational vs document, object-relational mismatch, graph models/Cypher/SPARQL/Datalog, wide-column/key-value, time-series & vector DBs **[Added]**; link to DBMS)
   - `storage-engines-and-indexing` (DDIA Ch 3: hash indexes, SSTables & LSM-trees, B-trees, Bloom filters, R-trees/multi-column/secondary indexes, in-memory DBs; link to DBMS indexing)
   - `olap-batch-and-warehousing` (DDIA Ch 3 & Ch 10: OLTP vs OLAP, data warehousing, star/snowflake schemas, columnar storage, Parquet, materialized views/data cubes, **Batch Processing** — MapReduce, distributed filesystems, map/reduce-side joins, Spark/Flink overview)
   - `object-and-blob-storage` (SDI Ch 14–15, DDIA Ch 10 brief + **[Added]**: object vs block vs file storage, S3 architecture/buckets/keys, multipart uploads, presigned URLs, lifecycle tiers, metadata DB pairing)

6. **`distributed-data`**
   - `replication` (SDI Ch 1, DDIA Ch 5: single-leader, sync vs async, failover, replication logs, replication lag anomalies — read-your-writes/monotonic/consistent prefix, multi-leader, write conflicts & CRDTs/OT **[Added nuance]**, leaderless + quorums + sloppy quorums/hinted handoff + vector clocks)
   - `sharding-and-partitioning` (SDI Ch 1, DDIA Ch 6: key-range vs hash partitioning, hot spots/celebrity problem, local vs global secondary indexes, rebalancing strategies, request routing)
   - `consistent-hashing` (SDI Ch 5, DDIA Ch 6: hash ring, virtual nodes, minimizing remapping, real-world use cases)
   - `transactions-and-isolation` (DDIA Ch 7 + link to DBMS transactions/concurrency: ACID nuance, single- vs multi-object ops, Read Committed, Snapshot Isolation/Repeatable Read, lost updates, write skew & phantoms, serializability — serial execution, 2PL, SSI)

7. **`queues-and-stream-processing`**
   - `message-queues-and-pubsub` (SDI Ch 1 & 10, DDIA Ch 4 & Ch 11: messaging systems, queues vs pub/sub vs partitioned logs/Kafka, consumer groups/offsets/retention, RabbitMQ vs SQS vs Kafka **[Added comparisons]**)
   - `stream-processing-and-cdc` (DDIA Ch 11: keeping systems in sync, **Change Data Capture (CDC)**, **Event Sourcing**, **CQRS**, state/streams/immutability, event vs processing time, windowing, stream joins)
   - `delivery-semantics-and-reliability` (DDIA Ch 11 + **[Added]**: at-most-once, at-least-once, effectively-once/idempotency, dead-letter queues, ordering guarantees, backpressure, transactional outbox **[Added]**, Saga pattern, durable execution/workflows **[Added]**)

8. **`search`**
   - `full-text-search-and-inverted-indexes` (DDIA Ch 3 p. 99/105–107 & Ch 6 term-partitioned indexes + **[Added]**: inverted index internals, tokenization/stemming, TF-IDF/BM25 intuition, Lucene/Elasticsearch segments, fuzzy search, vector embeddings/hybrid search **[Added]**)
   - `autocomplete-and-prefix-search` (SDI Ch 13 + conceptual core: tries, prefix caching, frequency ranking, offline vs online updates)

9. **`authentication-and-security`**
   - `authentication-and-sessions` (SDI Ch 1 stateless tier + **[Added]**: AuthN vs AuthZ, stateful session IDs vs stateless JWTs, refresh tokens, password hashing, CSRF/CORS/XSS essentials; link to CN security)
   - `oauth-oidc-and-authorization` (DDIA Ch 4 brief mention + **[Added]**: OAuth 2.0 flows, OIDC, RBAC/ABAC, API keys, service-to-service mTLS)
   - `rate-limiting` (SDI Ch 4: token bucket, leaky bucket, fixed/sliding window log & counter, distributed Redis counters, race conditions, placement & HTTP 429 headers)

10. **`compute-containers-and-delivery`**
    - `stateless-compute-and-scaling` (SDI Ch 1: stateless web tier, horizontal autoscaling, shared session stores, vertical vs horizontal)
    - `containers-and-orchestration` (**[Added]**: VMs vs containers, Docker images/layers, Kubernetes essentials — Pods, Deployments, Services, Ingress, ConfigMaps/Secrets, HPA)
    - `serverless-and-faas` (**[Added]**: FaaS/Lambda model, event triggers, autoscaling to zero, cold starts, execution limits, serverless vs containers vs VMs)
    - `cicd-and-deployment-strategies` (**[Added]**: CI/CD pipeline stages, automated testing/artifacts, rolling, blue-green, canary, shadow deployments, feature flags, zero-downtime DB migrations expand-and-contract)

11. **`monitoring-and-resilience`**
    - `monitoring-and-observability` (SDI Ch 1, DDIA Ch 1 + **[Added]**: logs vs metrics vs distributed tracing, structured logging, Four Golden Signals, RED/USE, dashboards, symptom-based alerting)
    - `resilience-and-fault-tolerance` (DDIA Ch 8 + **[Added]**: partial failures, unreliable networks, timeouts/unbounded delays, retries with exponential backoff & jitter, circuit breakers, bulkheads, load shedding, graceful degradation)
    - `multi-datacenter-and-high-availability` (SDI Ch 1: active-active vs active-passive, geo-routing, disaster recovery RPO/RTO **[Added]**, removing single points of failure)

12. **`distributed-systems-and-building-blocks`**
    - `clocks-pauses-and-partial-failures` (DDIA Ch 8: monotonic vs time-of-day clocks, clock skew/NTP, process pauses/GC, majority quorums, **fencing tokens**, Byzantine faults)
    - `consistency-consensus-and-coordination` (DDIA Ch 9: linearizability vs serializability, causality & Lamport timestamps, total order broadcast, **2PC**, fault-tolerant consensus — **Raft/Paxos**, **ZooKeeper/etcd** & distributed locks)
    - `unique-id-generator` (SDI Ch 7: UUID, DB auto-increment/ticket server, Twitter Snowflake, clock-skew link to DDIA Ch 8)
    - `distributed-key-value-store` (SDI Ch 6 + DDIA Ch 5–6 tie-in: Dynamo-style architecture, CAP, quorums, versioning/vector clocks, sloppy quorum, hinted handoff, anti-entropy/Merkle trees)

#### Part C — Project-Specific Case Studies (Built on Part B)
Each case study note must follow a consistent template: *Problem & Requirements → Back-of-the-Envelope Estimates → High-Level Architecture (SVG) → Deep Dives & Bottlenecks → Data Model / APIs → Trade-offs & Failure Modes → Components Used (links to Part B)*.

13. **`case-studies-core-services`**
    - `url-shortener` (SDI Ch 8: Base62 vs hash+collision, redirects 301 vs 302, caching, analytics)
    - `web-crawler` (SDI Ch 9: BFS frontier, politeness, DNS resolver, Bloom filter/dedup, traps)
    - `notification-system` (SDI Ch 10: iOS/Android/SMS/email, queues, rate limiting, retries, templates, dedup)
    - `search-autocomplete-system` (SDI Ch 13: end-to-end data gathering, trie builder, serving, sharding)

14. **`case-studies-social-and-realtime`**
    - `news-feed-system` (SDI Ch 11 **combined with DDIA Ch 1 Twitter home-timeline fan-out example p. 31–33**: fan-out on write vs read, hybrid celebrity model, timeline caching, trade-offs)
    - `chat-system` (SDI Ch 12: 1:1 & group chat, WebSockets, KV message store, presence/heartbeat, push notifications, multi-device sync)

15. **`case-studies-media-and-storage`**
    - `youtube-video-streaming` (SDI Ch 14: upload/transcoding DAG, adaptive bitrate HLS/DASH, blob storage + CDN, optimization & error handling)
    - `google-drive-file-sync` (SDI Ch 15: block-level chunking/delta sync, metadata DB, conflict handling, long polling/notifications, cold storage)

### 5. Execution Workflow (Do Not Write Everything Blindly in One Dump)
1. **Phase 1 — Plan & pause:** Verify exact page ranges from both PDFs using a quick script (do not dump copyrighted text), confirm the exact topic/note list (propose splitting any dense note or merging trivial ones), write `notes/system-design/_subject.json`, and present the plan for approval before authoring all notes.
2. **Phase 2 — Write in batches:** After approval, author **1–2 topics per batch** in order (Part A → Part B → Part C), generating clean SVG diagrams as you go, so depth, accuracy, and readability stay high across every note.
3. **Phase 3 — Verify:** Run `npm run assets:sync`, verify all relative Markdown links and `./assets/*.svg` references resolve, verify YAML frontmatter + `## Key facts` + `## Commonly confused` + `## Prerequisites` parse cleanly with `scripts/lib/markdown-notes.ts`, and verify every SVG is valid XML with a white background rect.

### 6. Repo Guardrails
- **Notes only for now:** Do **not** edit `src/lib/types.ts`, `src/lib/subjects.ts`, `scripts/extend-schedule.ts`, `content/questions/`, or `content/schedule/daily.json` unless I ask separately.
- **Note on `npm run content:validate`:** Adding `notes/system-design/_subject.json` will cause `scripts/validate-content.ts` to report `>= 25 scorable questions needed` for each new topic—that is expected in this notes-only phase. Mention it in your final summary instead of fabricating placeholder questions or weakening the validator.
- Never commit or quote large chunks of the PDFs in `referances/`.

Commit and push changes after you are done.