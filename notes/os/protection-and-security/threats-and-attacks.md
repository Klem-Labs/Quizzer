---
title: Threats, Attacks and Assets
subject: os
topic: protection-and-security
source: operating systems.pdf
source_pages: [87, 88]
printed_pages: ["7.88", "7.89"]
status: in_review
---

# Threats, Attacks and Assets

## Threats and attacks

### Unauthorized disclosure

This is a threat to confidentiality. The attacks that follow from this threat are:

1. **Exposure:** Sensitive data are directly released to an unauthorized entity.
2. **Interception:** An unauthorized entity directly accesses sensitive data travelling between authorized sources and destinations.
3. **Inference:** A threat action where an unauthorized entity indirectly accesses sensitive data by reasoning from characteristics or by-products of communications.
4. **Intrusion:** An unauthorized entity gains access to sensitive data by circumventing a system's security protections.

### Deception

This is a threat to either system integrity or data integrity. The attacks that can result are:

1. **Masquerade:** An unauthorized entity gains access to a system or performs a malicious act by posing as an authorized entity.
2. **Falsification:** False data deceive an authorized entity.
3. **Repudiation:** An entity deceives another by falsely denying responsibility for an act.

### Disruption

A circumstance or event that interrupts or prevents the correct operation of system services and functions. **[Added]** It is a threat to availability or system integrity. The attacks for this threat are:

1. **Incapacitation:** Prevents or interrupts system operation by disabling a system component.
2. **Corruption:** Undesirably alters system operation by adversely modifying system functions or data.
3. **Obstruction:** A threat action that interrupts delivery of system services by hindering system operation.

### Usurpation

A circumstance or event that results in control of system services or functions by an unauthorized entity. **[Added]** It is a threat to system integrity. The attacks for this threat are:

1. **Misappropriation:** An entity assumes unauthorized logical or physical control of a system resource.
2. **Misuse:** Causes a system component to perform a function or service that is detrimental to system security.

| Threat | Attacks |
| --- | --- |
| Unauthorized disclosure | Exposure, interception, inference, intrusion |
| Deception | Masquerade, falsification, repudiation |
| Disruption | Incapacitation, corruption, obstruction |
| Usurpation | Misappropriation, misuse |

## Threats and assets

The assets of a computer system are hardware, software, data and communication lines.

- **Hardware:** A major threat to computer system hardware is the threat to availability (e.g., theft of CD-ROMs).
- **Software:**
  1. A key threat to software is an attack on availability (e.g., deletion of software).
  2. A threat to integrity.
  3. A threat to confidentiality.
- **Data:** Threats to data are attacks on availability, confidentiality and integrity.
- **Communication lines and networks:** Two types of attack, passive and active.

> **[Added]** Theft of a CD-ROM can also break confidentiality, since the thief can read the data on it.

## Passive attacks

1. These are in the nature of monitoring of the transmissions.
2. Attackers obtain information that is being transmitted.
3. There are two types of passive attack:
   - Release of message contents
   - Traffic analysis
4. These are very difficult to detect because they do not involve any alteration of the data.

> **[Added]** Traffic analysis looks at the pattern of messages, such as who is communicating, how often and how long the messages are, even when the contents are encrypted.

## Active attacks

1. These attacks involve some modification of the data stream or the creation of a false stream, and can be subdivided into four categories:
   - Replay
   - Masquerade
   - Modification of messages
   - Denial of service
2. It is difficult to prevent active attacks absolutely.

> **[Added]** Replay means capturing a message and sending it again later. Denial of service means preventing normal use of a system, for example by overloading it.

## Passive and active attacks compared

| | Passive | Active |
| --- | --- | --- |
| Changes data | No | Yes |
| Examples | Release of message contents, traffic analysis | Replay, masquerade, modification, denial of service |
| Main difficulty | Hard to detect | Hard to prevent |
| **[Added]** Best defence | Prevention, such as encryption | Detection and recovery |

## Key facts

- Unauthorized disclosure threatens confidentiality. Deception threatens integrity.
- There are two types of passive attack and four of active attack.

## Commonly confused

- **Interception and inference:** interception reads the data directly. Inference works it out indirectly.
- **Falsification and repudiation:** falsification gives false data. Repudiation falsely denies an action.

## Prerequisites

- [Security Objectives](./security-objectives.md)
