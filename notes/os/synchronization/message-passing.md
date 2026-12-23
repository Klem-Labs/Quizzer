---
title: Message Passing
subject: os
topic: synchronization
source: operating systems.pdf
source_pages: [24, 25]
printed_pages: ["7.25", "7.26"]
status: in_review
---

# Message Passing

When processes interact with one another, two fundamental requirements must be satisfied:

1. Synchronization
2. Communication

One approach to provide both of these is **message passing**. The primitive functions in message passing are:

- `send(destination, message)`
- `receive(source, message)`

## Synchronization

There must be some synchronization between two processes for them to communicate with each other.

- **Send:** When a send primitive is executed in a process, the sender is either blocked until the message is received, or not blocked.
- **Receive:** When a process issues a receive primitive there are two possibilities:
  1. If a message has previously been sent, the message is received and execution continues.
  2. If there is no waiting message, then either (i) the process is blocked until a message arrives, or (ii) the process continues to execute, abandoning the attempt to receive.

Thus, the sender and receiver may be in one of these combinations:

| Send | Receive | Notes |
| --- | --- | --- |
| Blocking | Blocking | Allows tight synchronization. **[Added]** Also called a rendezvous. |
| Non-blocking | Blocking | Useful synchronization. Possibility of generating repeated messages. |
| Non-blocking | Non-blocking | No need to wait. |

## Addressing

There are two types of addressing methods: direct and indirect.

### Direct addressing

The send primitive includes a specific identifier of the destination process. The receive primitive can be handled in one of two ways:

- **Explicit:** The process must know ahead of time from which process a message is expected. Useful for cooperating concurrent processes.
- **Implicit:** The source parameter of the receive primitive possesses a value returned when the receive operation has been performed. Example: printer server.

### Indirect addressing

Messages are not sent directly from sender to receiver but rather are sent to a shared data structure consisting of queues that can temporarily hold messages. These queues are referred to as **mailboxes**. The relationship between the sender and receiver can be one-to-one, one-to-many, many-to-one or many-to-many.

![Four sender and receiver relationships: one-to-one, many-to-one through a port, one-to-many and many-to-many through a mailbox](./assets/mailbox-relationships.svg)

In the many-to-one case, the figure labels the mailbox a **port**.

## Message format

![A message has a header with message type, destination ID, source ID, message length and control information, followed by a body with the message contents](./assets/message-format.svg)

| Part | Fields |
| --- | --- |
| Header | Message type, destination ID, source ID, message length, control information |
| Body | Message contents |

> **[Corrected]** The figure's label "Message contexts" should read "Message contents".

## Queuing discipline

The queuing discipline may be:

- FIFO
- Priority

## Mutual exclusion using message passing

```c
const int n = /* number of processes */;
void P(int i)
{
    message msg;
    while (true)
    {
        receive(box, msg);
        /* critical section */;
        send(box, msg);
        /* remainder */;
    }
}
void main()
{
    create_mailbox(box);
    send(box, null);
    begin(P(1), P(2), ..., P(n));
}
```

1. A set of concurrent processes share a mailbox `box`, which can be used by all processes to send and receive.
2. The mailbox is initialized to contain a single message with null content. A process wishing to enter its critical section first attempts to receive a message.
3. If the mailbox is empty, then the process is blocked.
4. Once a process has acquired the message, it performs its critical section and then places the message back into the mailbox.
5. Hence, the message functions as a token that is passed from process to process.

> **[Added]** This assumes a non-blocking send and a blocking receive.

## Key facts

- Message passing provides both synchronization and communication.
- For mutual exclusion, the mailbox starts with exactly one message.
- Indirect addressing uses mailboxes, which decouple senders from receivers.

## Commonly confused

- **Explicit and implicit addressing:** with explicit addressing, the receiver names the sender in advance. With implicit addressing, it learns who the sender was after receiving.

## Prerequisites

- [Critical Section and Mutual Exclusion](./critical-section.md)
