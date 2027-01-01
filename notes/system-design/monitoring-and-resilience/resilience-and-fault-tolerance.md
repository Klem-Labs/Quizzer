---
title: Resilience and Fault Tolerance
subject: system-design
topic: monitoring-and-resilience
source: "Designing Data-Intensive Applications (Kleppmann)"
source_pages: [287, 288, 289, 290, 291, 292, 293, 294, 295, 296, 297, 298, 299, 300]
printed_pages: ["265", "266", "267", "268", "269", "270", "271", "272", "273", "274", "275", "276", "277", "278"]
status: in_review
---

# Resilience and Fault Tolerance

> **Interview focus:** "The payment service is slow. What happens to your system?" The expected words are timeout, retry with **backoff and jitter**, circuit breaker, bulkhead and graceful degradation.

On one computer, things work or they do not. In a distributed system, **some parts break while others work**, and you may not even know which. That is a **partial failure**. With thousands of machines, something is always broken. So we build a reliable system out of unreliable parts.

## You cannot tell why there is no answer

You sent a request and heard nothing. Perhaps:

1. The request was lost.
2. It is waiting in a queue.
3. The other machine crashed.
4. It is only slow, or paused.
5. It did the work, and the **reply** was lost.

From outside, all five look **the same**. The only tool is a **timeout**, and after it you still do not know if the work was done. That is why retries need [idempotency](../queues-and-stream-processing/delivery-semantics-and-reliability.md).

## Choosing a timeout

Too long: users wait and your threads are all stuck. Too short: healthy but busy services are declared dead, and their work moves to others, who then become overloaded too.

There is no correct number. Networks and queues have **no upper limit** on delay. Measure real response times and choose something a little above p99. Some systems adapt the value automatically.

**[Added]** Two rules: **always set one** (many libraries wait forever by default), and give the whole request a **deadline** that is passed on. If the user gives up after 2 seconds, the fifth service in the chain should not still be working.

The patterns below are **[Added]**.

## Retries: helpful and dangerous

A short hiccup is cured by trying again. But retries also **multiply** load at the worst moment. Three layers that each try 3 times make $3^3 = 27$ calls for one click. This is a **retry storm**.

- **Exponential backoff:** wait 1, 2, 4, 8 seconds.
- **Jitter:** add randomness, or thousands of clients come back at the same instant.
- **Limit** the number of tries, and retry in **one** layer only.
- Retry only **temporary** errors (timeouts, 503, 429). Never retry a 400.

```python
delay = random.uniform(0, min(30, 0.5 * 2 ** attempt))   # "full jitter"
```

## Circuit breaker

The fuse in your house switches off before the wires burn. When a service keeps failing, **stop calling it** for a while.

![Closed lets calls through, open fails at once, and half-open tests whether the service has recovered](./assets/circuit-breaker.svg)

You win twice: your threads are not stuck waiting, and the sick service gets time to recover.

## Bulkhead

A ship is divided into compartments, so one hole does not sink it. Give each dependency its **own limited pool** of threads or connections. If recommendations hang, they use up their own 20 threads, and checkout still has its own.

## Load shedding and degradation

**Load shedding:** when you are overloaded, refuse some requests **quickly** (503) so the rest still work. Drop the least important first: analytics before payments. Serving 80% well beats serving 100% too late.

**Graceful degradation:** return something simpler.

| Broken | Show instead |
| --- | --- |
| Recommendations | The general bestseller list |
| Live stock | "Check availability in store" |
| The database leader | Read-only mode |
| Search | Browsing by category |

## A cascade, step by step

1. The payment service slows from 100 ms to 10 s.
2. Checkout threads all wait for it.
3. Checkout stops answering, so the gateway waits for checkout.
4. Users press refresh. The traffic doubles.
5. Everything is down, because of **one slow** service.

**Slow is worse than dead.** A dead service fails at once. A slow one takes your resources with it. The cure, in order: timeout, circuit breaker, bulkhead, fallback.

Some outages keep going even after the cause is gone, because the retries alone are enough to overload the system. This is a **metastable failure**. You must cut the load to get out.

## Test it

- **Load tests** to find the breaking point before your users do.
- **Chaos engineering:** break things on purpose, starting small. Netflix's Chaos Monkey switches off random servers, during office hours.
- **Game days:** practise a failover. A backup that was never restored is only a hope.

## Key facts

- In a partial failure some parts work and others do not, and you cannot always tell which.
- A timeout does not tell you whether the work was done.
- Retry only temporary errors, with exponential backoff, jitter and a limit.
- A circuit breaker stops calls to a failing service and tests later whether it has recovered.
- A bulkhead gives each dependency its own limited resources.
- Load shedding rejects some work so that the rest succeeds.
- A slow dependency can do more harm than a dead one.

## Commonly confused

- **Fault vs failure:** A fault is one part misbehaving. A failure is when the whole system stops serving users.
- **Circuit breaker vs retry:** A retry hopes the problem is short. A circuit breaker accepts that it is not.
- **Backoff vs jitter:** Backoff makes the waits longer. Jitter makes them random, so that clients spread out.
- **Load shedding vs rate limiting:** Load shedding protects an overloaded system. Rate limiting enforces a quota per client at all times.
- **Resilience vs redundancy:** Redundancy is having spares. Resilience is continuing to work when things go wrong.

## Prerequisites

- [Reliability, Scalability and Maintainability](../system-design-foundations/reliability-scalability-maintainability.md)
- [Delivery Semantics and Reliability](../queues-and-stream-processing/delivery-semantics-and-reliability.md)
- [Rate Limiting](../authentication-and-security/rate-limiting.md)
