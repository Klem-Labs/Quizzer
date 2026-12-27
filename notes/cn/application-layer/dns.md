---
title: Domain Name System (DNS)
subject: cn
topic: application-layer
source: CN notes.pdf
source_pages: [44, 45]
printed_pages: ["8.45", "8.46"]
status: in_review
---

# Domain Name System (DNS)

People remember names, but networks need addresses. The **Domain Name System (DNS)** maps domain names such as `www.cisco.com` to IP addresses. If the address changes, the name can stay the same.

> **[Corrected]** The source says that DNS maps a URL to an IP address. DNS resolves only the domain name inside the URL.

DNS is a distributed set of servers. No single server holds all the names.

## UDP or TCP

DNS uses port **53** with both UDP and TCP.

- Responses of up to 512 bytes use UDP.
- For a larger response, the UDP server sends a shortened one, and the client asks again over TCP.

> **[Added]** The EDNS extension now allows UDP responses larger than 512 bytes. TCP is also used for zone transfers between servers.

## Name space

Names form an inverted tree with one **root** at the top and at most **128 levels**. A domain name is read from its node up to the root.

| Part | Role |
| --- | --- |
| **Root servers** | Know the servers of every top-level domain |
| **Top-level domain (TLD)** servers | Know the authoritative servers of the domains below them |
| **Authoritative servers** | Hold the actual records of a domain |

- **Generic domains:** `com` (commercial), `edu` (education), `org` (non-profit), `gov` (government), `mil` (military)
- **Country domains:** `in` (India), `us` (United States)

A **zone** is a part of the tree that one authority manages. A domain can delegate parts of itself to other zones, so that each stays easy to manage.

## Resolving a name

The DNS client on a host is called the **resolver**. It asks the **local DNS server**, usually provided by the ISP, which finds the answer on its behalf.

![DNS lookup in eight steps: the host asks the local server, which asks the root server, then the top-level domain server, then the authoritative server, and returns the address to the host](./assets/dns-resolution.svg)

1. The host asks its local server.
2. The local server asks a root server, which (3) names the TLD server.
4. It asks the TLD server, which (5) names the authoritative server.
6. It asks the authoritative server, which (7) returns the address.
8. The local server returns the address to the host.

> **[Added]** The host's query is **recursive**: it wants the final answer. The local server's queries are **iterative**: each reply either answers or names the next server to ask. Servers **cache** answers, so most lookups skip several of these steps.

**[Added]** **Concise resolution trace (`www.example.com`, cold cache):**

```text
Host  --(1) recursive: www.example.com?--------> Local DNS resolver
      <-(8) 93.184.216.34 (cached for TTL)-----  |
                                                 |--(2) iterative--> Root (.)
                                                 |<-(3) ask .com TLD-|
                                                 |--(4) iterative--> .com TLD server
                                                 |<-(5) ask ns1.example.com
                                                 |--(6) iterative--> Auth (ns1.example.com)
                                                 |<-(7) A 93.184.216.34
```

## Resource records

Each domain has **resource records**. A record is a 5-tuple:

| Field | Meaning |
| --- | --- |
| Name | The domain the record belongs to |
| Time to live | How long the record may be cached, in seconds (32 bits) |
| Class | `IN` for Internet |
| Type | The kind of record |
| Value | The data, such as an address or another name |

> **[Added]** Common types:
>
> | Type | Value |
> | --- | --- |
> | A | IPv4 address |
> | AAAA | IPv6 address |
> | CNAME | The canonical (real) name for an alias |
> | MX | The mail server of the domain |
> | NS | An authoritative name server |
> | PTR | The name for an address, used in reverse lookup |

**[Added]** **Example DNS resource records:**

```text
example.com.                      3600  IN  NS     ns1.example.com.
example.com.                      3600  IN  MX  10 mail.example.com.
example.com.                      300   IN  A      93.184.216.34
example.com.                      300   IN  AAAA   2606:2800:220:1:248:1893:25c8:1946
www.example.com.                  300   IN  CNAME  example.com.
34.216.184.93.in-addr.arpa.       3600  IN  PTR    example.com.
```

## Key facts

- DNS uses port 53, normally over UDP.
- The lookup order is root, TLD, authoritative.
- A resource record holds name, time to live, class, type and value.

## Commonly confused

- **Domain and zone:** A domain is a whole subtree of names. A zone is the part of it that one authority manages.
- **DNS time to live and IP TTL:** The DNS value is in seconds and controls caching. The IP value counts hops.

## Prerequisites

- [Application Layer Basics](./application-layer-basics.md)
- [User Datagram Protocol (UDP)](../transport-layer/udp.md)
