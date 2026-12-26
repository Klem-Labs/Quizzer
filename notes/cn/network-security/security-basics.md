---
title: Network Security Basics
subject: cn
topic: network-security
source: CN notes.pdf
source_pages: [65, 66]
printed_pages: ["8.66", "8.67"]
status: in_review
---

# Network Security Basics

## Security goals

| Term | Meaning |
| --- | --- |
| **Identification** | Stating who you are |
| **Authentication** | Proving that you are who you claim to be |
| **Access control (authorization)** | Deciding what an authenticated user may do |
| **Availability** | The system works when needed and recovers quickly from interruptions |
| **Confidentiality** | Information is not disclosed to unauthorized people |
| **Integrity** | Information is not altered without authorization, whether on purpose or by accident |
| **Accountability** | Actions can be traced to the person who performed them |
| **Non-repudiation** | Nobody can deny having sent, received or changed something |

> **[Added]** Confidentiality, integrity and availability are together known as the **CIA triad**.

## Threat, vulnerability and attack

- A **threat** is anything that could disrupt a system. It may be hostile, accidental or natural.
- A **vulnerability** is a weakness in the design, configuration, implementation or management of a system.
- An **attack** is a specific technique that exploits a vulnerability.

For example, denial of service is a threat, a flaw in the operating system is a vulnerability, and the "ping of death" is an attack that uses it.

## Passive and active attacks

| | Passive | Active |
| --- | --- | --- |
| What happens | Traffic is watched and recorded | The system or its data is changed or disrupted |
| Examples | Packet sniffing, traffic analysis | Denial of service, probing systems |
| Detection | Very hard | Easier |
| Damage | Gathers information for later use | Can be severe |

> **[Added]** Passive attacks are best **prevented**, by encryption, because they are so hard to detect. Other active attacks are masquerade, replay and modification of messages.

## Malicious software

| Type | Behaviour |
| --- | --- |
| **Virus** | Attaches itself to a host program and spreads when that program runs |
| **Worm** | An independent program that spreads by itself through networks |
| **Trojan horse** | Hides inside a program that looks legitimate, and performs a hidden function |
| **Logic bomb** | Acts when certain conditions are met. Often planted by an insider |

A **denial-of-service (DoS)** attack does not try to steal information. It makes a system unavailable to its legitimate users.

> **[Added]** In a **distributed** denial-of-service (DDoS) attack, the traffic comes from many machines at once.

## Protection

- Security software against viruses, worms and Trojan horses
- Spam filters on mail servers
- Strong encryption, which makes sniffed packets unreadable

## Key facts

- Authentication proves identity. Authorization sets permissions.
- A virus needs a host program. A worm does not.
- Passive attacks are hard to detect. Active attacks are easier to detect but do more damage.
- Denial of service attacks availability.

## Commonly confused

- **Threat, vulnerability and attack:** What could go wrong, the weakness that allows it, and the technique that exploits it.
- **Identification and authentication:** Giving a user name is identification. Giving the password is authentication.

## Prerequisites

- [Application Layer Basics](../application-layer/application-layer-basics.md)
