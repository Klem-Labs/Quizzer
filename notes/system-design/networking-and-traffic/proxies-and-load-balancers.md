---
title: Proxies and Load Balancers
subject: system-design
topic: networking-and-traffic
source: "System Design Interview (Alex Xu); Designing Data-Intensive Applications (Kleppmann)"
source_pages: ["SDI 14", "SDI 15", "DDIA 153", "DDIA 227", "DDIA 228", "DDIA 229"]
printed_pages: ["131", "205", "206", "207"]
status: in_review
---

# Proxies and Load Balancers

> **Interview focus:** L4 vs L7, picking a balancing algorithm for a given workload, and the classic follow-up: "isn't the load balancer itself a single point of failure?"

A good restaurant has a host at the door. Guests do not choose a waiter. The host knows who is free, who is on a break, and who handles large groups. A **load balancer** is that host for your servers.

![Forward proxy in front of clients, reverse proxy in front of servers, and an L4 balancer feeding an L7 balancer that routes by path](./assets/proxies.svg)

## Forward and reverse proxies

A **proxy** sits in the middle and makes requests for someone else.

| | Forward proxy | Reverse proxy |
| --- | --- | --- |
| Acts for | Clients | Servers |
| Hides | Who the client is | Which servers exist |
| Typical jobs | Company web filtering, caching, privacy | Load balancing, TLS, caching, compression |
| Examples **[Added]** | Squid, a corporate proxy | Nginx, HAProxy, Envoy |

A load balancer is a reverse proxy whose main job is spreading traffic. Users see its public IP, and the servers keep **private IPs** that the internet cannot reach.

## L4 and L7

**[Added]** The names come from the [OSI Reference Model](../../cn/network-fundamentals/osi-model.md).

| | L4 (transport) | L7 (application) |
| --- | --- | --- |
| Sees | IPs and ports | URL, headers, cookies |
| Decides per | TCP connection | HTTP request |
| Can route `/api` and `/images` differently | No | Yes |
| TLS | Passes it through (usually) | Ends it, so it can read the request |
| Cost | Very low, very fast | More CPU per request |
| Choose for | Databases, game servers, raw throughput | Web apps, APIs, microservices |

> **The long-connection trap:** HTTP/2 and gRPC send many requests over **one** connection. An L4 balancer places that connection once, so one server may get all the work. Use L7 balancing for them, or balance in the client.

## Algorithms

**[Added]**

| Algorithm | Picks | Best when |
| --- | --- | --- |
| **Round robin** | The next server in turn | Equal servers, similar requests |
| **Weighted round robin** | In turn, by capacity | Mixed server sizes, canary releases |
| **Least connections** | The least busy server | Requests vary a lot in length, WebSockets |
| **Least response time** | The fastest server now | Latency matters most |
| **IP hash** | By client address | Simple stickiness |
| **Consistent hashing** | By a key such as user ID | Cache servers: keep a key on the same server |
| **Power of two choices** | The better of two random servers | Many balancers with slightly old data |

The last one is a favourite: checking just **two** random servers avoids nearly all bad choices, without everyone rushing to the same "least busy" server.

## Health checks

**[Added]**

- **Active:** the balancer calls `/health` every few seconds. A few failures in a row remove the server, a few successes bring it back.
- **Passive:** it watches real traffic for errors and timeouts.

Keep the check **shallow** ("am I able to serve?"). If `/health` also tests the shared database, one database hiccup makes **every** server look dead and takes the whole site down.

When you remove a server on purpose, let it finish its current requests first. This is **connection draining**.

## TLS termination

**[Added]** The balancer decrypts HTTPS, then forwards the request. You manage certificates in one place and free the servers from handshakes. Traffic behind the balancer is then plain text, so sensitive systems encrypt again to the server (**re-encryption**, or mTLS between services). TLS certificates are covered in [Digital Signatures and Certificates](../../cn/network-security/digital-signatures-and-certificates.md).

## API gateway

**[Added]** An **API gateway** is an L7 reverse proxy with API features: authentication, [rate limiting](../authentication-and-security/rate-limiting.md), request routing, version routing, usage metrics, and sometimes joining several responses. It keeps those jobs out of every service. Do not put business logic in it, or it becomes a bottleneck that every team must wait for.

## Is the load balancer a single point of failure?

**[Added]** Yes, if you run one. Common fixes:

- **Active-passive pair:** a standby takes over the same **virtual IP** when the heartbeat stops.
- **Active-active group:** several balancers behind DNS or anycast.
- **Managed balancer:** the cloud provider runs many copies across zones.

## Key facts

- A forward proxy acts for clients. A reverse proxy acts for servers.
- L4 balancing sees IPs and ports. L7 balancing sees the HTTP request and can route by path or header.
- Round robin suits similar requests. Least connections suits long or uneven ones.
- A load balancer stops sending traffic to servers that fail health checks.
- TLS termination at the balancer centralises certificates but leaves internal traffic plain unless it is encrypted again.
- Run load balancers in redundant pairs or groups, or they become a single point of failure.

## Commonly confused

- **Load balancer vs reverse proxy:** Every L7 load balancer is a reverse proxy. A reverse proxy with one server behind it balances nothing.
- **Load balancer vs API gateway:** A load balancer spreads traffic. A gateway also handles API concerns such as authentication and quotas.
- **Sticky sessions vs stateless servers:** Stickiness works around state kept on a server. Stateless servers remove the need for it.
- **Health check vs monitoring:** A health check decides whether to send traffic now. Monitoring tells people what is going on.

## Prerequisites

- [DNS and Request Routing](./dns-and-request-routing.md)
- [OSI Reference Model](../../cn/network-fundamentals/osi-model.md)
- [Transport Layer, Ports and Sockets](../../cn/transport-layer/ports-and-sockets.md)
