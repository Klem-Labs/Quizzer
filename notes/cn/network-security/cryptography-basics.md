---
title: Cryptography Basics
subject: cn
topic: network-security
source: CN notes.pdf
source_pages: [66, 67, 68, 69]
printed_pages: ["8.67", "8.68", "8.69", "8.70"]
status: in_review
---

# Cryptography Basics

**Cryptography** protects information by changing its form. **Encryption** turns readable **plaintext** into unreadable **ciphertext**, and **decryption** turns it back. An encryption algorithm is also called a **cipher**.

The security of a good cipher depends on keeping the **key** secret and long enough.

> **[Added]** The algorithm itself is assumed to be public. This is **Kerckhoffs's principle**.

## Stream and block ciphers

- A **stream cipher** encrypts the plaintext as a continuous stream, a small unit at a time.
- A **block cipher** encrypts a fixed-size block at a time.

A weak cipher that handles letters or words separately lets patterns in the plaintext show in the ciphertext. In English, the most common letters are E, T, A, O, N and I, and the most common pair is TH. An attacker can use this.

> **[Added]** Modern stream ciphers avoid the problem by combining the data with a key stream that never repeats. A block cipher can leak patterns too: if every block is encrypted separately (ECB mode), equal blocks give equal ciphertext. In **cipher block chaining (CBC)**, each plaintext block is XORed with the previous **ciphertext** block first, which hides repetition.

## Symmetric key encryption

The **same secret key** encrypts and decrypts.

- It is fast.
- The two parties must first share the key safely, so it does not suit first contact over an open network.
- It gives no proof of who sent a message, because both parties hold the same key. It therefore cannot provide non-repudiation.

> **[Added]** For $n$ people to communicate in private pairs, $n(n-1)/2$ secret keys are needed.

### Data Encryption Standard (DES)

DES is a symmetric block cipher.

- The key has 64 bits, of which 8 are parity bits, so the effective key is **56 bits**.
- It was used widely in cash machines and point-of-sale networks.

> **[Added]** DES encrypts 64-bit blocks in 16 rounds, with a different 48-bit subkey in each round. A 56-bit key can now be broken by trying every key. **Triple DES** applies DES three times, and **AES**, with keys of 128, 192 or 256 bits, has replaced both.

## Asymmetric key encryption

Also called **public key cryptography**. Each person has a pair of keys:

- a **public key**, which anyone may know
- a **private key**, which only the owner knows

What one key of the pair encrypts, only the other can decrypt. Knowing the public key does not reveal the private key.

| Aim | Encrypt with | Decrypt with |
| --- | --- | --- |
| Confidentiality | Receiver's public key | Receiver's private key |
| Authentication | Sender's private key | Sender's public key |

> **[Added]** Public key algorithms are slow. In practice they protect a short symmetric **session key**, and the session key encrypts the data.

| | Symmetric | Asymmetric |
| --- | --- | --- |
| Keys | One shared secret key | A public and private pair |
| Speed | Fast | Slow |
| Key sharing | Difficult | Easy |
| Examples | DES, AES | RSA |

> **[Added]** For $n$ people, asymmetric encryption needs only $n$ key pairs, or $2n$ keys.

## Key facts

- DES has an effective key of 56 bits and is symmetric.
- For confidentiality, encrypt with the receiver's public key.
- Symmetric encryption is faster than asymmetric encryption.

## Commonly confused

- **Secret key and private key:** A secret key is shared by two parties. A private key belongs to one person only.
- **Which key encrypts:** Use the receiver's public key to hide a message. Use the sender's private key to prove who sent it.

## Prerequisites

- [Network Security Basics](./security-basics.md)
