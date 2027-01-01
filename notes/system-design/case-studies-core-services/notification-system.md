---
title: Design a Notification System
subject: system-design
topic: case-studies-core-services
source: "System Design Interview (Alex Xu)"
source_pages: [179, 180, 181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 192, 193, 194, 195]
printed_pages: []
status: in_review
---

# Design a Notification System

> **Interview focus:** Never lose one, rarely send one twice, and never let one broken provider stop the others. The answer is **a queue per channel** plus retries, deduplication and user settings.

## Problem & Requirements

Other services say "tell Asha that her parcel has shipped". We deliver it by push, SMS or email.

**Functional**

- Channels: iOS push, Android push, SMS, email.
- Triggered by other services, or by a schedule.
- Users can **opt out**, by channel and by type.

**Non-functional**

- **Soft real time:** seconds are good, a short delay under load is acceptable.
- **No lost notifications.** Few duplicates.
- New channels and providers can be added easily.

## Back-of-the-Envelope Estimates

| Channel | Per day | Average per second |
| --- | --- | --- |
| Push | 10 million | 116 |
| Email | 5 million | 58 |
| SMS | 1 million | 12 |

**[Added]** The average is harmless. The problem is the **burst**: a breaking news push to 10 million people in 5 minutes is **33,000 per second**. That is what queues are for.

**Storage** **[Added]**: 16 million × 500 bytes = 8 GB per day, or about 3 TB a year for the log.

**Cost** **[Added]**: at an example price of USD 0.01, a million SMS a day is USD 10,000 a day. Push is nearly free. So prefer push, and keep SMS for what really matters.

## High-Level Architecture

![Services call one API, which writes to a separate queue for each channel, and workers pass messages to the providers](./assets/notification-system.svg)

1. A service calls the **notification API** with an event.
2. The API checks the caller, the user's settings and limits, and whether this event was **already seen**.
3. It writes to the log and puts a message in the queue of each channel.
4. **Workers** build the text from a template and call the provider.
5. On failure, the message goes back for a retry, and finally to the dead-letter queue.

**You cannot reach a phone directly.** Apple's **APNs** and Google's **FCM** keep the connection to the device. Your server sends them a **device token** and the message. For SMS and email you use providers such as Twilio or SendGrid, because reliable delivery is a business of its own.

## Deep Dives & Bottlenecks

### Why one queue per channel?

If the SMS provider is down, its queue grows. Push and email do not notice. With a single queue, the stuck SMS messages would block everything. It is a [bulkhead](../monitoring-and-resilience/resilience-and-fault-tolerance.md).

**[Added]** Split by **urgency** too. A login code must not wait behind 10 million marketing emails.

### Never lose one

Save the notification in the **log** before you answer the caller. Then, if a worker crashes, the queue delivers it again. **[Added]** The calling service should use a [transactional outbox](../queues-and-stream-processing/delivery-semantics-and-reliability.md), or its event can be lost before it ever reaches us.

### Rarely send one twice

Each event has an **ID**. If we have seen it, drop it. But exactly once is **impossible**: the provider may have sent the SMS, and then our worker crashed before noting it. Use the provider's idempotency key if it offers one.

### Respect the user

- **Settings** by user, channel and type, checked **just before sending**.
- **Frequency limit:** for example, at most 5 marketing messages a day. Someone who is annoyed turns off everything, for ever.
- **[Added]** **Quiet hours** in the user's time zone. Group several events: "Asha and 4 others liked your photo".
- **[Added]** Opting out of marketing is a legal right in many countries. A login code is not marketing.

### Templates

"Hi `{{name}}`, your order `{{id}}` has shipped." One approved text, many uses, consistent wording, and translations in one place.

### Retries

Retry temporary errors with growing delays. Do **not** retry when the provider says that the **token is invalid**: the app was removed, so delete the token. **[Added]** Give each message an expiry. A login code from 20 minutes ago is useless.

### Is it working?

- **Queue length** is the first number to watch. Growing? Add workers.
- Follow each message: created, sent, delivered, opened, clicked.
- Watch the error rate **for each provider**, and have a second SMS provider ready.

## Data Model / APIs

```text
POST /v1/notifications
{ "event_id": "order-991-shipped", "user_id": 42, "type": "order_shipped", "params": { "id": 991 } }
-> 202 Accepted
```

The answer is 202 and not 200: accepted, not yet delivered.

| Table | Important columns |
| --- | --- |
| `users` | email, phone, time zone, language |
| `devices` | user_id, **device_token**, platform, last_seen. One user has many |
| `settings` | user_id, channel, type, opted_in |
| `notifications` | event_id (**unique**), user_id, status, attempts, created_at |

## Trade-offs & Failure Modes

- **Provider down:** the queue holds messages. Switch to a second provider, and throw away expired ones.
- **Order:** parallel workers do not keep it. "Delivered" may arrive before "shipped". Usually acceptable, or put a user's messages in one partition.
- **Burst:** a campaign can also overload **your own site**, when everyone opens the app at once. Spread it over some minutes.
- **Security:** only known services may call the API. Put no secrets in a push text, since it shows on a locked screen.
- **Build or buy:** for a small product, a ready-made service is the better answer.

## Components Used

- [Message Queues and Pub/Sub](../queues-and-stream-processing/message-queues-and-pubsub.md) for separate channels
- [Delivery Semantics and Reliability](../queues-and-stream-processing/delivery-semantics-and-reliability.md) for retries, deduplication and the dead-letter queue
- [Rate Limiting](../authentication-and-security/rate-limiting.md) per user and per provider
- [Caching Fundamentals and Strategies](../caching/caching-fundamentals-and-strategies.md) for settings and templates
- [Resilience and Fault Tolerance](../monitoring-and-resilience/resilience-and-fault-tolerance.md) for failing providers
- [Monitoring and Observability](../monitoring-and-resilience/monitoring-and-observability.md) for queue length and delivery rate

## Key facts

- APNs delivers to iOS devices and FCM to Android devices, using device tokens.
- A queue per channel isolates the failure of one provider.
- Store the notification before acknowledging it, so that it cannot be lost.
- A unique event ID removes most duplicates, but exactly-once delivery is impossible.
- Check opt-out settings and frequency limits before sending.
- Remove invalid device tokens instead of retrying them.
- Queue length is the key health metric.

## Commonly confused

- **Push vs in-app notification:** A push goes through Apple or Google and arrives when the app is closed. An in-app message uses your own connection while it is open.
- **Sent vs delivered:** Sent means the provider accepted it. Delivered means it reached the device.
- **Transactional vs marketing:** Transactional messages answer something the user did. Marketing needs consent.
- **Device token vs user ID:** A device token names one installation of the app. A user may have several.

## Prerequisites

- [Message Queues and Pub/Sub](../queues-and-stream-processing/message-queues-and-pubsub.md)
- [Delivery Semantics and Reliability](../queues-and-stream-processing/delivery-semantics-and-reliability.md)
- [Rate Limiting](../authentication-and-security/rate-limiting.md)
