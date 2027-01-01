---
title: Encoding and Schema Evolution
subject: system-design
topic: apis-and-communication
source: "Designing Data-Intensive Applications (Kleppmann)"
source_pages: [130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 154, 155, 156, 157]
printed_pages: ["108", "109", "110", "111", "112", "113", "114", "115", "116", "117", "118", "119", "120", "121", "122", "123", "124", "125", "126", "132", "133", "134", "135"]
status: in_review
---

# Encoding and Schema Evolution

> **Interview focus:** "You deploy a new version with an extra field while old servers are still running. What breaks?" That is backward and forward compatibility, and it is asked for APIs, databases and event streams.

Objects in memory are full of pointers, which mean nothing to another process. To store or send data you must turn it into bytes: **encoding** (or serialization). The reverse is **decoding**.

The bytes are the easy part. The hard part is **change**: during a rolling upgrade, old and new code run side by side.

![New code reading old data is backward compatibility, old code reading new data is forward compatibility](./assets/compatibility.svg)

- **Backward compatible:** new code can read old data. This is easier, because you know what the old format looked like.
- **Forward compatible:** old code can read new data. This is harder, because old code must **ignore** what it does not know.

## The formats

The same small record (a name, a number, two interests) takes:

| Format | Size | Field names in the data? | Schema needed? |
| --- | --- | --- | --- |
| JSON | 81 bytes | Yes | No |
| MessagePack (binary JSON) | 66 bytes | Yes | No |
| Thrift CompactProtocol | 34 bytes | No, tag numbers | Yes |
| Protocol Buffers | 33 bytes | No, tag numbers | Yes |
| Avro | 32 bytes | No, nothing at all | Yes, the exact writer's schema |

**Language-specific formats** (Java `Serializable`, Python `pickle`) tie you to one language, handle versions badly, and can let an attacker run code when you decode untrusted bytes. Avoid them for anything that lasts.

**JSON** is readable and works everywhere, with sharp edges:

- Integers above $2^{53}$ lose precision in JavaScript. Twitter's API therefore sends tweet IDs twice, as a number and as a **string**.
- It has no binary type. People use Base64, which **[Added]** adds about 33% to the size.

**Rule of thumb:** JSON for public APIs, and a schema-based binary format between your own services or for large volumes.

## Protocol Buffers: tags are forever

```protobuf
syntax = "proto3";

message Person {
  string user_name = 1;
  int64 favorite_number = 2;
  repeated string interests = 3;
  string photo_url = 4;      // added later
}
```

The encoded data holds the **tag number** (1, 2, 3), never the name. So:

| Change | Safe? | Why |
| --- | --- | --- |
| Rename a field | Yes | Names are not in the binary data |
| Add a field with a new tag | Yes | Old code skips unknown tags |
| Add a **required** field | **No** | New code would reject old data |
| Remove an optional field | Yes | But never reuse its tag |
| Change or reuse a tag | **No** | Old bytes get a new, wrong meaning |
| Widen int32 to int64 | Risky | Old code may cut off large values |

> **[Added]** The source shows `required` and `optional` from proto2. In proto3, `required` is gone, because it made schema changes dangerous. Use `reserved 4;` to stop anyone reusing a removed tag.

## Avro: two schemas meet

Avro data has no tags and no types. It is just values in a row, so the reader must know the **writer's schema**. At read time, Avro compares the writer's schema with the **reader's schema** and matches fields **by name**:

- The reader lacks the field: ignore it.
- The writer lacks the field: use the reader's **default value**.

So the rule is: **only add or remove fields that have a default**.

How does the reader get the writer's schema?

| Situation | Solution |
| --- | --- |
| Big file of many records | Schema once at the start of the file |
| Database rows | A version number in each record, schemas in a table |
| Network connection | Agreed when connecting |
| Kafka messages **[Added]** | A schema ID in each message, looked up in a **schema registry** |

With no tag numbers to manage, Avro suits schemas that are generated automatically, such as database dumps.

## Three ways data flows

| Flow | Who reads later | What you need |
| --- | --- | --- |
| **Database** | Newer code, and sometimes older code | Both directions |
| **Service call** | Servers are upgraded first, then clients | Backward on requests, forward on responses |
| **Message queue** | Any consumer, at any time | Both directions |

**Data outlives code.** You can replace all servers in minutes, but a row written five years ago is still in its old format.

**The lost field trap:** new code writes `photo_url`. Old code reads the row into its own object, changes the name, and writes it back. The photo URL is gone. Preserve unknown fields, or update only the columns you changed.

## Key facts

- Backward compatibility means new code reads old data. Forward compatibility means old code reads new data.
- Rolling upgrades need both, because old and new versions run at the same time.
- Protocol Buffers and Thrift identify fields by tag number, so a tag must never change or be reused.
- Avro matches the writer's and reader's schemas by field name and fills gaps with defaults.
- New fields must be optional or have a default value.
- JSON numbers above $2^{53}$ lose precision in JavaScript, so send large IDs as strings.

## Commonly confused

- **Backward vs forward compatibility:** Backward looks back at old data with new code. Forward is old code facing data from its future.
- **Encoding vs encryption:** Encoding changes the format so that it can be stored or sent. Encryption hides the content.
- **Serialization vs serializability:** Serialization turns objects into bytes. Serializability is a transaction isolation guarantee.
- **Protobuf vs Avro:** Protobuf stores tag numbers in the data. Avro stores no field information and needs the writer's schema.

## Prerequisites

- [REST API Design](./rest-api-design.md)
