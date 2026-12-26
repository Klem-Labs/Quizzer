---
title: Email: SMTP, POP3 and IMAP4
subject: cn
topic: application-layer
source: CN notes.pdf
source_pages: [42, 43]
printed_pages: ["8.43", "8.44"]
status: in_review
---

# Email: SMTP, POP3 and IMAP4

Email uses one protocol to send mail and another to fetch it.

| Protocol | Direction | Transport and port |
| --- | --- | --- |
| **SMTP** | **Push:** sends mail towards the receiver's mail server | TCP 25 |
| **POP3** | **Pull:** fetches mail from the server | TCP 110 |
| **IMAP4** | **Pull:** reads and manages mail on the server | TCP 143 |

> **[Added]** The IMAP port is not in the source.

## Parts of the system

1. **User agent (UA):** The program people use to compose, read, reply to and forward messages. It keeps an inbox and an outbox.
2. **Mail transfer agent (MTA):** Transfers the mail between servers, using SMTP.
3. **MIME:** SMTP carries only ASCII text. **Multipurpose Internet Mail Extensions** converts other data, such as text in other scripts, to ASCII at the sender and back at the receiver.
4. **Mail access protocol:** Fetches mail from the mail server. POP3 and IMAP4 are the two in use.

The path of a message is:

1. Sender's user agent to the sender's mail server: **SMTP**
2. Sender's mail server to the receiver's mail server: **SMTP**
3. Receiver's mail server to the receiver's user agent: **POP3 or IMAP4**

> **[Added]** SMTP cannot do the last step, because it only pushes. The receiver's computer may be off when the mail arrives, so the mail waits on the server until it is fetched.

## POP3

POP3 is simple and has two modes:

- **Delete mode (default):** Mail is downloaded and removed from the server.
- **Copy mode:** Mail is downloaded and kept on the server.

With POP3, a user cannot organize mail in folders on the server, search it there, or look at part of a message before downloading it.

> **[Corrected]** The source says that POP3 is not in use. Many servers still support it, but IMAP4 is preferred.

## IMAP4

IMAP4 removes these limits. A user can:

- create, delete and rename mailboxes on the server, and arrange them in a hierarchy
- read the header of a message before downloading it
- search messages for particular text on the server
- download part of a message

## Key facts

- SMTP pushes mail. POP3 and IMAP4 pull it.
- SMTP uses port 25 and POP3 uses port 110, both over TCP.
- MIME lets SMTP carry data that is not ASCII.
- POP3 deletes mail from the server by default.

## Commonly confused

- **SMTP and POP3:** SMTP is also used between mail servers. POP3 is used only between the receiver and their server.
- **POP3 and IMAP4:** POP3 moves mail to one device. IMAP4 keeps it on the server, so several devices see the same mailbox.

## Prerequisites

- [Application Layer Basics](./application-layer-basics.md)
