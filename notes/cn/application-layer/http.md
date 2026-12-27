---
title: Hypertext Transfer Protocol (HTTP)
subject: cn
topic: application-layer
source: CN notes.pdf
source_pages: [43]
printed_pages: ["8.44"]
status: in_review
---

# Hypertext Transfer Protocol (HTTP)

**HTTP** is the protocol used to access data on the World Wide Web. It uses TCP on port **80**.

- The client sends a **request**, and the server returns a **response**.
- HTTP uses a single TCP connection for both. Unlike FTP, it has no separate control connection.
- HTTP is **stateless**. The server treats each request and response as a separate pair and remembers nothing between them.

> **[Added]** Websites add state on top with **cookies**: small values that the server sets and the browser returns with later requests.

## Methods

| Method | Purpose |
| --- | --- |
| GET | Requests a document |
| HEAD | Requests information about a document, without the document itself |
| POST | Sends information from the client to the server |
| PUT | Stores a document on the server |
| TRACE | Echoes the request back |
| CONNECT | Asks a proxy to open a tunnel |
| OPTIONS | Asks which options are available |

> **[Corrected]** The source says that PUT sends a document from the server to the client. PUT sends it from the client to the server. It also lists CONNECT only as reserved. CONNECT is used mostly for HTTPS through a proxy.

> **[Added]** The first digit of a response's status code gives its type: 2xx success, 3xx redirection, 4xx client error (404 Not Found) and 5xx server error.

## Connections

### Non-persistent

A new TCP connection is opened for every request and response. Each object takes **2 RTTs**: one to open the connection and one for the request and response. Every connection also begins with slow start. This was the behaviour of HTTP/1.0.

### Persistent

One TCP connection carries several requests and responses. This reduces congestion and delivers content faster. It is the **default from HTTP/1.1**.

> **[Corrected]** The source says that persistent connections begin with HTTP/2.0, and then that they are the default in HTTP/1.1. The second statement is right.

> **[Added]** **Example:** A page has one HTML file and 10 small images on the same server. Ignoring transmission time:
>
> - Non-persistent, one at a time: $11 \times 2 = 22$ RTTs
> - Persistent, without pipelining: $1 + 11 = 12$ RTTs
> - Persistent, with pipelining: $1 + 1 + 1 = 3$ RTTs

**[Added]** **Raw HTTP/1.1 request and response:**

```http
GET /index.html HTTP/1.1
Host: example.com
User-Agent: Mozilla/5.0
Accept: text/html
Connection: keep-alive
```

```http
HTTP/1.1 200 OK
Content-Type: text/html; charset=UTF-8
Content-Length: 1256
Connection: keep-alive

<!doctype html><html>...</html>
```

**[Added]** **RTT comparison (1 HTML + 5 small images on the same server, ignoring transmission time):**

| Mode | Formula ($N = 5$ images) | Total RTTs | Breakdown |
| --- | --- | --- | --- |
| Non-persistent (serial) | $2(1 + N)$ | **12 RTTs** | 2 RTTs per object (1 TCP + 1 req/res) |
| Non-persistent (5 parallel connections) | $2 + 2$ | **4 RTTs** | 2 RTTs for HTML + 2 RTTs for all 5 images in parallel |
| Persistent (no pipelining) | $1 + (1 + N)$ | **7 RTTs** | 1 TCP + 1 HTML + 5 sequential image RTTs |
| Persistent (with pipelining) | $1 + 1 + 1$ | **3 RTTs** | 1 TCP + 1 HTML + 1 RTT for all 5 pipelined images |

## Proxy servers

A **proxy server** keeps copies of recent responses. If it can answer a request from its copies, the original server is not contacted. This reduces the load on the server, the traffic and the delay.

## Key facts

- HTTP uses TCP port 80 and is stateless.
- A non-persistent connection needs 2 RTTs per object.
- Persistent connections are the default in HTTP/1.1.
- HEAD returns only the headers.

## Commonly confused

- **Stateless and connectionless:** HTTP keeps no memory between requests, yet it runs over TCP, which is connection-oriented.
- **POST and PUT:** POST gives the server data to process. PUT stores a document at the given address.

## Prerequisites

- [Application Layer Basics](./application-layer-basics.md)
- [TCP Connection Management](../transport-layer/tcp-connection-management.md)
