---
title: Design YouTube (Video Streaming)
subject: system-design
topic: case-studies-media-and-storage
source: "System Design Interview (Alex Xu)"
source_pages: [255, 256, 257, 258, 259, 260, 261, 262, 263, 264, 265, 266, 267, 268, 269, 270, 271, 272, 273, 274, 275, 276, 277, 278, 279, 280]
printed_pages: []
status: in_review
---

# Design YouTube (Video Streaming)

> **Interview focus:** Keep the big bytes away from your servers. Upload **directly** to storage, transcode in **parallel**, stream from a **CDN**, and explain what that CDN costs.

## Problem & Requirements

**Functional**

- Upload a video, up to 1 GB.
- Watch it smoothly on phones, browsers and TVs.
- Change the quality.

**Non-functional**

- Playback starts fast and does not stop.
- Users all over the world.
- Low cost, high availability.
- Use ready-made cloud services. Even Netflix runs on AWS, and building your own CDN is not the task.

## Back-of-the-Envelope Estimates

| Quantity | Calculation | Result |
| --- | --- | --- |
| Uploads | 5 million users × 10% × 1 | 500,000 per day |
| New storage | 500,000 × 300 MB | **150 TB per day** |
| Data served | 5 million × 5 videos × 0.3 GB | 7.5 PB per day |
| CDN cost | 7.5 million GB × USD 0.02 | **USD 150,000 per day** |

Two lessons: reading moves 50 times more data than writing, and **the CDN bill is the biggest problem**. **[Added]** The source counts only the original file. Storing several qualities as well may double the storage or more.

## High-Level Architecture

![The creator uploads directly to storage, chunks are transcoded in parallel, and viewers stream segments from a CDN](./assets/video-platform.svg)

There are two separate paths:

- **Bytes:** client, storage, transcoding, CDN, viewer. They **never** pass through the API servers.
- **Metadata:** title, owner, status. Normal API servers with a database and a cache.

**Uploading**

1. The client asks the API for a **presigned URL** and sends the file straight to storage ([Object and Blob Storage](../databases-and-storage/object-and-blob-storage.md)).
2. Transcoding begins.
3. The results go to encoded storage and the CDN. A "finished" event goes into a queue.
4. A handler sets the status in the database to **ready**.

## Deep Dives & Bottlenecks

### Why transcode?

- Raw video is **enormous**: an hour of HD can be hundreds of gigabytes.
- Devices understand different formats.
- Networks differ: a good line gets 1080p, a phone on a train gets 240p.

A video file has a **container** (`.mp4`, the box) and **codecs** (H.264, VP9, AV1, which are ways of packing the picture). Newer codecs make smaller files but take far more computing.

### Processing as a graph

Steps depend on each other: split the file, encode the video in many qualities, encode the sound, make thumbnails, add a watermark, put it all together. Describe this as a **DAG** (directed acyclic graph). Everything that does not depend on something else runs **at the same time**.

- A **scheduler** breaks the graph into tasks.
- A **resource manager** matches waiting tasks with free workers, by priority.
- **Workers** each do one kind of task.
- Partial results are stored, so a retry does not start from zero.

### Splitting makes it fast

Cut the video into pieces of a few seconds that can be decoded alone, each a **GOP** (group of pictures). **[Added]** A 1-hour video in 6-second pieces gives 600 pieces. With 100 workers and 12 seconds for each, that takes about **72 seconds** instead of 2 hours.

It also helps the upload: pieces go in parallel, and after a broken connection you send only the missing ones. Let people upload to a place **near** them.

### How streaming works

The player does not download the whole file. It works like this:

1. Get a small text file, the **manifest**, that lists all qualities and segments.
2. Fetch segment after segment, each 2 to 10 seconds long, over **normal HTTP**.
3. Measure the speed. Slow? Take the next segment in a lower quality. Fast? Go up.

This is **adaptive bitrate streaming**. The two common formats are **HLS** (Apple) and **MPEG-DASH**. Because segments are ordinary files, any [CDN](../networking-and-traffic/cdn.md) can cache them. The **player** decides, not the server.

### Making the CDN cheaper

Views follow a **long tail**: a few videos get nearly all the views.

- Serve **popular** videos from the CDN and the rest from your own storage.
- Make fewer versions of unpopular videos. Encode short ones only when somebody asks.
- Keep videos in the regions where they are popular.
- At a huge size, put your own cache boxes inside internet providers, as Netflix does.

**[Added]** If 10% of the videos make 90% of the traffic, but need only a fraction of the storage, the choice is clear. And a better codec that saves 30% of the data saves 30% of **that bill**, for every view.

### Protecting videos

- **DRM** (Widevine, FairPlay, PlayReady): a licence is needed to play.
- **Encryption** (AES): decrypted only for allowed viewers.
- **Watermark:** does not stop copying, but shows the source.
- **[Added]** **Signed CDN URLs** that expire, so links cannot simply be shared.

## Data Model / APIs

```text
POST /v1/videos                  { "title": "...", "size": 314572800 }  -> 201 { "id": "v9", "upload_url": "..." }
GET  /v1/videos/v9               -> 200 { "title": "...", "status": "ready", "manifest_url": "https://cdn/..." }
```

| Table | Columns |
| --- | --- |
| `videos` | id, owner_id, title, **status** (uploading, processing, ready, failed), duration, created_at |
| `renditions` | video_id, quality, codec, object_key, bitrate |
| `views` | Counted from a stream of events, not by updating a row |

## Trade-offs & Failure Modes

| Failure | Answer |
| --- | --- |
| Upload breaks off | Resume with the missing parts |
| One piece fails to encode | Retry that piece |
| The file is broken | Do not retry, tell the creator |
| A worker dies | The task goes back to the queue |
| API server down | Stateless, another takes over |
| Database leader down | Promote a replica |
| CDN problem | **[Added]** A second CDN, chosen by the player |

- **Fast or complete:** publish as soon as 360p is ready, and add the higher qualities later. **[Added]**
- **Live streaming** is different: there are only seconds of delay, so small pieces must be encoded at once, and mistakes cannot be repaired afterwards.
- **Copyright and safety checks** run in the same graph. Block a video before it is public.

## Components Used

- [Object and Blob Storage](../databases-and-storage/object-and-blob-storage.md) for originals, versions and presigned URLs
- [Content Delivery Networks (CDN)](../networking-and-traffic/cdn.md) for delivery
- [Message Queues and Pub/Sub](../queues-and-stream-processing/message-queues-and-pubsub.md) between the steps
- [Batch Processing](../databases-and-storage/batch-processing.md) for the same idea of split and combine
- [Delivery Semantics and Reliability](../queues-and-stream-processing/delivery-semantics-and-reliability.md) for retries and workflows
- [Caching Fundamentals and Strategies](../caching/caching-fundamentals-and-strategies.md) for metadata
- [Stream Processing and Change Data Capture](../queues-and-stream-processing/stream-processing-and-cdc.md) for counting views

## Key facts

- Video bytes go directly to storage and come from the CDN, never through API servers.
- Transcoding creates several qualities and formats of one video.
- Splitting a video into independent pieces allows parallel encoding and resumable uploads.
- A DAG describes which processing steps depend on each other.
- In adaptive bitrate streaming, the player picks the quality of each segment.
- HLS and MPEG-DASH deliver segments over ordinary HTTP.
- CDN traffic is the largest cost, and the long tail of views shows where to save.

## Commonly confused

- **Container vs codec:** The container is the file format that holds video and sound. The codec is how they are compressed.
- **Streaming vs downloading:** Streaming plays small parts as they arrive. Downloading copies the whole file first.
- **Transcoding vs compression:** Transcoding converts between formats and qualities. Compression only makes the data smaller.
- **Bitrate vs resolution:** Resolution is the number of pixels. Bitrate is the amount of data per second.
- **HLS vs DASH:** Both are adaptive streaming over HTTP. HLS comes from Apple, and DASH is an open standard.

## Prerequisites

- [Object and Blob Storage](../databases-and-storage/object-and-blob-storage.md)
- [Content Delivery Networks (CDN)](../networking-and-traffic/cdn.md)
- [Message Queues and Pub/Sub](../queues-and-stream-processing/message-queues-and-pubsub.md)
