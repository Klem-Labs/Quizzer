---
title: The System Design Interview Framework
subject: system-design
topic: system-design-foundations
source: "System Design Interview (Alex Xu)"
source_pages: [51, 52, 53, 54, 55, 56, 57, 58, 60, 61, 62]
printed_pages: []
status: in_review
---

# The System Design Interview Framework

> **Interview focus:** The process itself. Interviewers look for collaboration, good questions and calm handling of ambiguity. The final diagram matters less than how you got there.

Imagine a colleague says, "We need something like WhatsApp. Ideas?" You would not draw boxes straight away. You would ask who it is for and how big it is. A system design interview is that conversation, squeezed into 45 minutes.

## The four steps

| Step | Time (of 45 min) | You leave with |
| --- | --- | --- |
| 1. Understand and scope | 3 to 10 min | A short list of features and numbers |
| 2. High-level design, get buy-in | 10 to 15 min | A box diagram the interviewer agrees with |
| 3. Deep dive | 10 to 25 min | Two or three hard parts solved well |
| 4. Wrap up | 3 to 5 min | Bottlenecks, failures, next steps |

## Step 1: Understand the problem

Answering fast without understanding the requirements is a **red flag**, not a sign of skill. Ask:

- Which features are we building? Which are out of scope?
- How many users now, and in a year?
- Web, mobile or both?
- What matters most: speed, correctness or availability?
- Is there existing technology we should reuse?

If the interviewer says "you decide", state an assumption and **write it down**.

**[Added]** Split what you hear into two lists. For a news feed:

| Functional (what it does) | Non-functional (how well) |
| --- | --- |
| Create a post | 10 million daily users |
| See friends' posts, newest first | Feed loads in under 200 ms (p99) |
| Photos and videos allowed | A few seconds of delay is fine |
| Up to 5,000 friends | Feed stays up even if the ranking service is down |

Three good features beat ten vague ones.

## Step 2: High-level design

- Draw the main boxes: clients, load balancer, services, data stores, cache, CDN, queue.
- Walk through **one or two real use cases** along the arrows. This exposes missing pieces.
- Do a quick [estimate](./back-of-the-envelope-estimation.md) if scale decides the design. Ask whether the interviewer wants it.
- Show API endpoints and the data model when the problem is small enough for them to matter.
- Then ask: "Does this look reasonable before I go deeper?"

**[Added]** A safe order: APIs, then data model, then the diagram. Writing `POST /posts` and `GET /feed` first makes the boxes almost draw themselves.

## Step 3: Deep dive

Go deep on the parts that make **this** problem hard, and let the interviewer steer.

| Problem | Worth a deep dive | Usually not |
| --- | --- | --- |
| [URL shortener](../case-studies-core-services/url-shortener.md) | Generating short unique codes | The login page |
| [Chat](../case-studies-social-and-realtime/chat-system.md) | Delivery, online status, latency | Emoji rendering |
| [News feed](../case-studies-social-and-realtime/news-feed-system.md) | Fan-out for celebrities | The exact ranking formula |

For each part: give **two options**, compare them, choose one, and say what would change your mind (see [Architecture Trade-offs](./architecture-tradeoffs.md)).

## Step 4: Wrap up

- Name the bottlenecks yourself. Never say the design is perfect.
- Cover failures: a server dies, the network drops, a dependency is slow.
- Mention operations: metrics, logs and rollout.
- Say what changes at 10× the users.
- Recap the design in two sentences.

## Do and don't

| Do | Don't |
| --- | --- |
| Ask, then confirm | Jump to a solution |
| Think aloud | Go silent for three minutes |
| Start simple, then add parts for a reason | Over-engineer: Kafka and 12 services for 100 users |
| Offer alternatives | Defend one idea stubbornly |
| Ask for a hint when stuck | Give up |

**[Added]** Name technologies only if you can explain why. "A queue, because uploads are slow and can be retried" beats "I'd use Kafka".

## Key facts

- The four steps are scope, high-level design with buy-in, deep dive, wrap up.
- In a 45-minute round, spend 3 to 10 minutes on scope and up to 25 on deep dives.
- Jumping to a solution before clarifying requirements is a red flag.
- Over-engineering is also a red flag. Every component needs a reason.
- Always get agreement on the high-level design before going deep.
- Finish by naming bottlenecks and failure cases yourself.

## Commonly confused

- **Functional vs non-functional requirements:** Functional says what the system does. Non-functional says how fast, how available and how large.
- **High-level design vs deep dive:** The first covers the whole system briefly. The second covers two or three parts thoroughly.

## Prerequisites

- [Architecture Trade-offs](./architecture-tradeoffs.md)
- [Back-of-the-Envelope Estimation](./back-of-the-envelope-estimation.md)
