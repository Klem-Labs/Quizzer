---
title: REST API Design
subject: system-design
topic: apis-and-communication
source: "System Design Interview (Alex Xu); Designing Data-Intensive Applications (Kleppmann)"
source_pages: ["SDI 146", "SDI 147", "DDIA 149", "DDIA 150", "DDIA 151", "DDIA 154"]
printed_pages: ["127", "128", "129", "132"]
status: in_review
---

# REST API Design

> **Interview focus:** Clean resource names, correct status codes, **idempotency** for payments, and cursor pagination. These come up in almost every design round, because you write the API first.

An API is a restaurant menu. Guests should understand it without visiting the kitchen, and the kitchen can change its equipment without reprinting the menu. **REST** is a style, not a protocol: name things with URLs, and use HTTP's own features for actions, caching and errors. HTTP itself is covered in [Hypertext Transfer Protocol (HTTP)](../../cn/application-layer/http.md).

## Resources and methods

URLs are **nouns**. The method is the **verb**.

| Request | Meaning | Safe | Idempotent |
| --- | --- | --- | --- |
| `GET /orders/42` | Read | Yes | Yes |
| `POST /orders` | Create | No | **No** |
| `PUT /orders/42` | Replace fully | No | Yes |
| `PATCH /orders/42` | Change some fields | No | Not guaranteed |
| `DELETE /orders/42` | Remove | No | Yes |

- **Safe:** changes nothing on the server.
- **Idempotent:** doing it five times leaves the same result as doing it once. This is what makes a retry safe.

**[Added]** Prefer `/users/7/orders` over `/getOrdersByUser?id=7`. Avoid nesting deeper than two levels. For actions that are not really resources, a sub-resource works well: `POST /orders/42/cancellation`.

## Status codes worth knowing

**[Added]**

| Code | Use it when |
| --- | --- |
| 200, 201, 204 | OK, created, OK with no body |
| 202 | Accepted, the work happens later |
| 301, 302 | Moved permanently, moved temporarily |
| 304 | Your cached copy is still good |
| 400, 422 | Malformed request, well-formed but invalid |
| 401, 403 | **Who are you?**, **I know you, and no** |
| 404, 409 | Not found, conflict with the current state |
| 429 | Too many requests |
| 500, 502, 503, 504 | Server bug, bad upstream, overloaded, upstream timeout |

A `4xx` means the client should change something. A `5xx` or `429` may be worth retrying. Never return `200` with `{"error": ...}` inside: monitoring and clients will both miss it.

## Idempotency keys

A customer taps "Pay". The server charges the card, but the reply is lost. The app retries. Has the customer paid twice?

**[Added]** The client creates a unique key **once per action** and sends it with every retry:

```http
POST /payments HTTP/1.1
Idempotency-Key: 5f2b9c1e-7a41-4d0e-9a53-1c2f

{"order_id": 42, "amount": 49900, "currency": "INR"}
```

1. The server inserts the key into a table with a **unique constraint**, in the same transaction as the payment.
2. If the insert succeeds, it does the work and stores the response with the key.
3. If the key already exists, it returns the stored response and does nothing else.
4. Keys expire after a day or so.

A "check, then insert" in two steps is a race: two retries can both pass the check. Let the unique constraint decide.

## Pagination

**[Added]**

| | Offset: `?limit=20&offset=10000` | Cursor: `?limit=20&after=eyJpZCI6...` |
| --- | --- | --- |
| Query | Reads and throws away 10,000 rows | Jumps through an index: `WHERE id < 981 ORDER BY id DESC` |
| Deep pages | Slow | Always fast |
| New items arriving | Rows repeat or get skipped | Stable |
| Jump to page 50 | Yes | No |
| Best for | Small admin tables | Feeds, large lists, public APIs |

The cursor must point to a **unique** position. If you sort by time, use `(created_at, id)`, because two rows can share a timestamp.

## Versioning

Clients you do not control may never upgrade, so old versions live for years. Adding an optional request parameter or a new response field is normally compatible. Removing or renaming one is not.

| Where | Example | Trade-off |
| --- | --- | --- |
| URL | `/v2/orders` | Obvious, easy to route and test |
| Header | `Accept: application/vnd.shop.v2+json` | Clean URLs, harder to see |
| Per API key | The server remembers the client's version | Friendly to clients, more server work |

Avoid new versions as long as you can by only **adding**. See [Encoding and Schema Evolution](./encoding-and-schema-evolution.md).

## HTTP caching

**[Added]**

- `Cache-Control: max-age=60` lets clients and CDNs reuse the response for 60 seconds.
- `ETag: "abc"` is a fingerprint. The client later sends `If-None-Match: "abc"` and gets a tiny `304` if nothing changed.
- The same ETag prevents lost updates. Send `If-Match: "abc"` with a `PUT`, and the server answers `412` if someone else changed the item first.

## Rate limits and webhooks

**[Added]** Tell clients their limits: `429` with `Retry-After: 30`. See [Rate Limiting](../authentication-and-security/rate-limiting.md).

A **webhook** turns things round: instead of clients asking "is it paid yet?", your server calls **their** URL. Do it properly:

- **Sign** the body (HMAC) so that the receiver knows it is you.
- **Retry** with growing delays. So the receiver must handle duplicates, using the event ID.
- The receiver should reply `200` quickly and do the work in the background.

## Key facts

- URLs name resources, and HTTP methods say what to do with them.
- GET, PUT and DELETE are idempotent. POST is not.
- An idempotency key makes a retried POST safe. A unique constraint enforces it.
- Cursor pagination stays fast and stable on large, changing lists. Offset pagination does neither.
- 401 means not authenticated. 403 means authenticated but not allowed.
- Adding optional fields is a compatible change. Removing or renaming fields is not.
- Webhook receivers must verify the signature and tolerate duplicates.

## Commonly confused

- **Safe vs idempotent:** A safe request changes nothing. An idempotent one may change something, but repeating it has no further effect.
- **PUT vs PATCH:** PUT replaces the whole resource. PATCH changes part of it.
- **401 vs 403:** 401 asks the client to log in. 403 refuses a known client.
- **Polling vs webhooks:** With polling, the client asks repeatedly. With a webhook, the server calls the client when something happens.

## Prerequisites

- [The System Design Interview Framework](../system-design-foundations/interview-framework.md)
- [Hypertext Transfer Protocol (HTTP)](../../cn/application-layer/http.md)
