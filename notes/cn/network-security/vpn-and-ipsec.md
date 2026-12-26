---
title: VPN and IPsec
subject: cn
topic: network-security
source: CN notes.pdf
source_pages: [16, 17]
printed_pages: ["8.17", "8.18"]
status: in_review
---

# VPN and IPsec

## Virtual private networks

A **virtual private network (VPN)** carries private data over a shared network, such as the Internet, so that only the intended recipient can read it. Encryption protects the data on the way. It costs much less than private long-distance lines.

- **Intranet (site to site):** Joins the offices of one organization.
- **Remote access:** Lets mobile or home workers reach the organization's network.

## IPsec

**IPsec** is a suite of IETF standards that protects data at the **IP packet level**. It provides:

1. **Authentication:** The packet really comes from the claimed sender.
2. **Integrity:** The contents were not changed on the way.
3. **Confidentiality:** The contents are hidden by encryption.

### Components

| Component | Confidentiality | Authentication and integrity | Role |
| --- | --- | --- | --- |
| **Authentication Header (AH)** | No | Yes | Protects against changes |
| **Encapsulating Security Payload (ESP)** | Yes | Yes | Encrypts and protects the payload |
| **Internet Key Exchange (IKE)** | | | Manages keys and security associations (SAs) |

> **[Added]** A security association is a one-way agreement on the algorithms and keys to use. Two-way traffic needs two.

### AH and ESP packets

![Original packet with IP header, TCP and data. With AH, a header is inserted after the IP header and the whole packet is authenticated. With ESP, the TCP header, data and ESP trailer are encrypted, and the ESP header to the ESP trailer is authenticated](./assets/ipsec-packets.svg)

- **AH** is inserted between the IP header and the rest of the packet. It authenticates the data and the IP header.
- **ESP** adds a header, a trailer and an authentication field. It encrypts the payload and the trailer. It does **not** encrypt its own header or the authentication field, and it does not authenticate the IP header.

> **[Added]** AH skips the IP header fields that change on the way, such as the TTL. NAT changes the addresses, which AH protects, so AH does not work through NAT.

Hash algorithms such as SHA and MD5 give each packet a **fingerprint**. A packet whose fingerprint does not match is discarded. IPsec can also offer **anti-replay** protection, which rejects copies of old packets.

AH and ESP can be used together for more protection.

> **[Added]** IPsec has two modes. **Transport mode** protects the payload and keeps the original IP header. **Tunnel mode** protects the whole packet and adds a new IP header. Site-to-site VPNs use tunnel mode.

## Key facts

- IPsec works at the network layer.
- AH gives no confidentiality. ESP does.
- AH authenticates the IP header. ESP, in the layout above, does not.
- IKE manages keys and security associations.

## Commonly confused

- **AH and ESP:** Choose ESP when the data must be secret. AH only shows that it has not been changed.
- **VPN and IPsec:** A VPN is the private network that results. IPsec is one way to build it.

## Prerequisites

- [Digital Signatures and Certificates](./digital-signatures-and-certificates.md)
- [Tunneling](../ipv4/tunneling.md)
