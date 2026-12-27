---
title: Digital Signatures and Certificates
subject: cn
topic: network-security
source: CN notes.pdf
source_pages: [69, 70]
printed_pages: ["8.70", "8.71"]
status: in_review
---

# Digital Signatures and Certificates

## Digital signatures

A **digital signature** lets a receiver check **who sent a message** (authentication) and that **it was not altered** (integrity). It is hard to forge and easy to check.

![Digital signature: the sender hashes the message to a digest and encrypts the digest with the sender's private key; the receiver decrypts it with the sender's public key and compares it with a freshly computed digest](./assets/digital-signature.svg)

**Signing:**

1. The sender passes the message through a hash function to get a short **message digest**.
2. The sender encrypts the digest with the **sender's private key**. The result is the signature, and it is appended to the message.

**Verifying:**

1. The receiver decrypts the signature with the **sender's public key** to recover the digest.
2. The receiver computes the digest of the received message.
3. If the two digests are equal, the signature is valid.

> **[Corrected]** The source says that the private key is used to hash the message. The hash function uses no key. The private key encrypts the digest that it produces.

> **[Added]** Only the sender has the private key, so a signature also gives **non-repudiation**.

A signature alone does **not hide** the message. If confidentiality is also needed, the sender encrypts the message and signature with the **receiver's public key**. The receiver decrypts them with their own private key and then checks the signature.

| Aim | Key used |
| --- | --- |
| Sign | Sender's private key |
| Verify | Sender's public key |
| Hide the message | Receiver's public key |
| Read the message | Receiver's private key |

**[Added]** **Worked sign-then-encrypt key pairing (Alice → Bob):** Provides authentication, integrity, non-repudiation, and confidentiality together:

| Step | Actor | Operation | Key used | Property achieved |
| --- | --- | --- | --- | --- |
| 1 | Alice | Hash `M` → digest `h` | None (e.g., SHA-256) | Compact fingerprint |
| 2 | Alice | Sign `h` → `sig` | **Alice's private key** (`Priv_A`) | Authentication, integrity, non-repudiation |
| 3 | Alice | Encrypt `(M ‖ sig)` → `C` | **Bob's public key** (`Pub_B`) | Confidentiality |
| 4 | Bob | Decrypt `C` → `(M ‖ sig)` | **Bob's private key** (`Priv_B`) | Only Bob can read `M` |
| 5 | Bob | Decrypt `sig` → `h₁`, compare with `SHA-256(M)` | **Alice's public key** (`Pub_A`) | Proves Alice sent unaltered `M` |

> **[Added]** A good hash function is **one-way** and makes it infeasible to find two messages with the same digest. MD5 and SHA-1 no longer meet this requirement. SHA-256 is a common choice.

## Digital certificates

A signature shows that a message matches a public key. It does not show **whose** key it is.

A **digital certificate** binds a person or organization to a public key. It is issued by a trusted third party, the **certification authority (CA)**, and is signed with the **CA's private key**. Anyone who trusts the CA can check the certificate with the CA's public key.

CAs form a hierarchy within a **public key infrastructure (PKI)**. Certificates make it possible for two parties to communicate securely on first contact.

**[Added]** **Concise TLS/HTTPS handshake overview (how certificates secure HTTP):**

```text
Browser (Client)                                     Web Server
  |-- ClientHello (TLS version, cipher, key share) ------>|
  |<-- ServerHello (cipher, key share) -------------------|
  |<-- Certificate (server pub key, signed by CA) --------|
  |<-- CertificateVerify (signed with server priv key) ---|
  |<-- Finished ------------------------------------------|
  |   [verifies cert with CA public key; derives session key]
  |-- Finished (encrypted with shared symmetric key) ---->|
  |<======== Encrypted HTTP requests / responses ========>|
```

Asymmetric cryptography handles identity and key exchange once; fast symmetric encryption (e.g., AES-GCM) protects the HTTP data that follows.

## Key facts

- The sender signs with their own private key.
- The digest is signed, not the whole message.
- A certificate binds an identity to a public key and is signed by the CA.

## Commonly confused

- **Signing and encrypting:** Signing uses the sender's private key and proves origin. Encrypting for secrecy uses the receiver's public key.
- **Signature and certificate:** A signature vouches for a message. A certificate vouches for a public key.

## Prerequisites

- [Diffie–Hellman and RSA](./public-key-algorithms.md)
