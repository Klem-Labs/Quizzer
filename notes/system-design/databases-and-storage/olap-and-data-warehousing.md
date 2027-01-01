---
title: OLAP and Data Warehousing
subject: system-design
topic: databases-and-storage
source: "Designing Data-Intensive Applications (Kleppmann)"
source_pages: [109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121]
printed_pages: ["87", "88", "89", "90", "91", "92", "93", "94", "95", "96", "97", "98", "99"]
status: in_review
---

# OLAP and Data Warehousing

> **Interview focus:** Why analytics never runs on the production database, and why column storage makes `SUM` queries fast. Common in data-heavy design rounds and SQL interviews.

A shop has a cash counter and an accounts office. The counter handles one customer at a time, fast (**OLTP**). The office goes through the whole year's bills to find trends (**OLAP**). Nobody lets the accountant block the counter for three hours.

## Getting data into the warehouse

A **data warehouse** is a separate database for analysis, holding a read-only copy of data from all the company's OLTP systems. Data arrives through **ETL**:

1. **Extract** from each source, as a periodic dump or a continuous stream.
2. **Transform** into a clean, analysis-friendly shape.
3. **Load** into the warehouse.

**[Added]** Modern cloud warehouses often use **ELT**: load the raw data first, then transform it with SQL inside the warehouse, because computing power there is cheap and the raw data stays available.

| | Data warehouse | Data lake **[Added]** | Lakehouse **[Added]** |
| --- | --- | --- | --- |
| Stores | Clean tables | Any raw files | Files with table features |
| Schema | On write | On read | On write, over open files |
| Users | Analysts | Data scientists, ML | Both |
| Examples | Snowflake, BigQuery, Redshift | Files in S3 | Delta Lake, Apache Iceberg |

## Star and snowflake schemas

Most warehouses use a **star schema**:

- The **fact table** in the centre has one row per event: a sale, a click. It is huge.
- **Dimension tables** around it describe who, what, where and when. They are small.

```sql
SELECT d.weekday, p.category, SUM(f.quantity) AS sold
FROM   fact_sales f
JOIN   dim_date d    ON f.date_key    = d.date_key
JOIN   dim_product p ON f.product_key = p.product_key
WHERE  d.year = 2026 AND p.category IN ('Fresh fruit', 'Candy')
GROUP  BY d.weekday, p.category;
```

Even the date is a dimension, so that you can store facts like "public holiday".

A **snowflake schema** splits dimensions further, for example product into brand and category tables. It is more normalized, but star schemas are often preferred because analysts find them simpler.

## Column-oriented storage

Fact tables often have over 100 columns, and a typical query uses 4 or 5. A **row store** keeps each row together, so it must read all 100. A **column store** keeps each column together, so it reads only what is needed.

![The same three-row table laid out row by row and column by column](./assets/row-vs-column.svg)

**[Added]** **Quick math:** 1 billion rows × 100 columns × 8 bytes = 800 GB. Reading 4 columns is 32 GB, which is 25 times less, before compression.

Three more wins follow:

- **Compression.** A column holds similar values. **Run-length encoding** turns "A, A, A, B" into "A×3, B×1". **Bitmap encoding** keeps one bitmap per distinct value, and `WHERE product IN (30, 68)` becomes a fast bitwise OR.
- **Vectorized processing.** The CPU works through tight arrays of compressed values, which makes good use of its cache.
- **Sort order.** Sort rows by the most-filtered column, often date. A query for last month skips the rest, and that column compresses extremely well. The whole **row** is sorted, never each column separately, or you could not put rows back together.

**Parquet** is the common open columnar file format.

### The price: writes

Inserting one row into the middle would rewrite every column file. The fix is the same as in [LSM-trees](./storage-engines-and-indexing.md): collect writes in memory, then merge them in bulk. So load a warehouse in **batches**, not row by row.

## Precomputing answers

- A **materialized view** stores the **result** of a query. It is fast to read, but must be refreshed when the data changes. A normal [view](../../dbms/sql/views.md) stores only the query.
- A **data cube** is a grid of totals across dimensions, such as sales by date and product. Totals are instant, but it cannot answer questions about anything that is not a dimension ("sales of items over 100 rupees").

Keep the raw events, and use cubes only to speed up common reports.

## Key facts

- OLTP serves many small transactions. OLAP scans large amounts of data for analysis.
- A data warehouse is a separate read-only copy, filled by ETL or ELT.
- A star schema has one large fact table surrounded by dimension tables.
- Column stores read only the needed columns and compress well, so they suit analytics.
- Column stores are slow at single-row writes, so load data in bulk.
- A materialized view stores query results and has to be refreshed.

## Commonly confused

- **OLTP vs OLAP:** OLTP handles live transactions by key. OLAP aggregates history over many rows.
- **Fact vs dimension table:** A fact table records events and numbers. A dimension table describes the things involved.
- **Star vs snowflake schema:** A star keeps dimensions flat. A snowflake normalizes them into sub-tables.
- **View vs materialized view:** A view runs its query each time. A materialized view reads stored results.
- **ETL vs ELT:** ETL transforms before loading. ELT loads raw data and transforms it inside the warehouse.

## Prerequisites

- [Architecture Trade-offs](../system-design-foundations/architecture-tradeoffs.md)
- [Storage Engines and Indexing](./storage-engines-and-indexing.md)
- [Aggregate Functions](../../dbms/sql/aggregate-functions.md)
