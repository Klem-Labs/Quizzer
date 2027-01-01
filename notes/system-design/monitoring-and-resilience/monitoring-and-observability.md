---
title: Monitoring and Observability
subject: system-design
topic: monitoring-and-resilience
source: "System Design Interview (Alex Xu); Designing Data-Intensive Applications (Kleppmann)"
source_pages: ["SDI 33", "SDI 84", "SDI 85", "DDIA 34", "DDIA 35", "DDIA 36", "DDIA 37"]
printed_pages: ["12", "13", "14", "15"]
status: in_review
---

# Monitoring and Observability

> **Interview focus:** "How do you know it is working?" Name the **four golden signals**, explain why you look at p99 and not the average, and say what deserves a phone call at night.

A car dashboard shows speed, fuel and a warning light. That is **monitoring**: known questions, always visible. When the engine makes a strange noise, a mechanic connects a computer and explores. That is **observability**: being able to answer questions you did not plan for.

## Three kinds of data

| | Logs | Metrics | Traces |
| --- | --- | --- | --- |
| What | One line per event | Numbers over time | The path of **one request** through all services |
| Answers | What exactly happened? | How much, how often? | **Where** did the time go? |
| Cost | High | Low and steady | Medium, so usually sampled |
| Tools **[Added]** | Loki, Elasticsearch | Prometheus, Grafana | Jaeger, Tempo |

They work together: a **metric** says p99 has jumped, a **trace** shows the payment call is slow, and the **log** gives the error text. **[Added]** OpenTelemetry is the common standard for producing all three.

### Logs

Collect logs from all servers in one place. **[Added]** Write them as **structured** data, so that machines can search them:

```json
{"ts":"2026-12-04T10:02:11Z","level":"error","service":"checkout","trace_id":"9f2c","user_id":42,"msg":"payment timeout","ms":3000}
```

The `trace_id` is the thread that ties everything together. Create it at the edge and pass it in every call. **Never log** passwords, tokens or card numbers.

### Metrics

The source suggests three levels:

- **Host:** CPU, memory, disk.
- **Service or tier:** the whole database tier, the whole cache tier.
- **Business:** daily active users, orders, revenue.

Business metrics often find problems first. If orders per minute fall to zero, something is wrong even if every server is green.

**[Added]** Beware of **cardinality**. A metric with a `user_id` label creates millions of time series and can bring down your monitoring. Put such details in logs and traces.

## What to measure

**[Added]** **The four golden signals** (from Google's SRE book):

1. **Latency:** how long requests take. Separate successes and failures, as errors are often fast.
2. **Traffic:** how many requests.
3. **Errors:** how many fail.
4. **Saturation:** how full things are: memory, connections, queue length.

| Method | Measure | For |
| --- | --- | --- |
| **RED** | Rate, Errors, Duration | Services |
| **USE** | Utilization, Saturation, Errors | Resources such as disks and CPUs |

## Percentiles, not averages

Ten requests: nine take 100 ms and one takes 5 seconds. The average is 590 ms, which describes **nobody**. Use percentiles:

- **p50** (median): half are faster. The typical experience.
- **p99:** 99% are faster. The unlucky ones, who are often your best customers, because they have the most data.

**Slow calls add up.** If a page needs 10 backend calls and each is slow 1% of the time, then $1 - 0.99^{10} \approx 9.6\%$ of pages are slow. This is **tail latency amplification**.

Two traps:

- **Never average percentiles** of several servers. The result means nothing. Add up their **histograms** and calculate from those.
- **Measure at the client too.** The server does not see time spent waiting in a queue or on the network.

## SLI, SLO and the error budget

**[Added]**

| Term | Meaning | Example |
| --- | --- | --- |
| **SLI** | The measurement | Share of requests answered in 300 ms |
| **SLO** | Your own target | 99.9% over 30 days |
| **SLA** | A promise to customers, with a penalty | 99.5% or money back |

An SLO of 99.9% leaves an **error budget** of 0.1%, or about 43 minutes a month. Budget left? Release quickly. Budget spent? Work on stability. It turns an argument into arithmetic.

## Alerts that people trust

**[Added]**

- Alert on **symptoms**, not causes. "Checkout fails for 5% of users" deserves a call. "CPU is at 85%" does not, if users are fine.
- Each alert needs an **action**. If there is nothing to do, it belongs on a dashboard.
- Link a **runbook**: what it means, what to check, how to roll back.
- Too many alerts cause **alert fatigue**, and then the real one is ignored.
- Use **burn rate**: warn when the error budget is being used up much faster than planned.

Dashboards should answer, from top to bottom: are users fine? Which service is not? Which resource is the reason? Mark deployments on the graphs, because "what changed?" is usually the right first question.

Also watch things that fail **silently**: a backup that did not run, a queue that grows, a certificate that expires next week.

## Key facts

- Logs describe events, metrics count things over time, and traces follow one request.
- The four golden signals are latency, traffic, errors and saturation.
- Percentiles show the real experience. Averages hide slow requests.
- Percentiles of different servers cannot be averaged.
- An SLO is an internal target, and the error budget is what it leaves over.
- Alert on user-visible symptoms with a clear action.
- A trace ID passed through every service connects logs and traces.

## Commonly confused

- **Monitoring vs observability:** Monitoring watches known problems. Observability lets you investigate unknown ones.
- **Latency vs response time:** DDIA uses latency for the waiting time and response time for everything the client sees. In daily speech they mean the same.
- **SLO vs SLA:** An SLO is your own goal. An SLA is a contract with consequences.
- **RED vs USE:** RED looks at services from the caller's side. USE looks at resources from the inside.

## Prerequisites

- [Reliability, Scalability and Maintainability](../system-design-foundations/reliability-scalability-maintainability.md)
- [Stateless Compute and Scaling](../compute-containers-and-delivery/stateless-compute-and-scaling.md)
