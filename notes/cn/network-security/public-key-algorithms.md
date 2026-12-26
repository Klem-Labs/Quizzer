---
title: Diffie–Hellman and RSA
subject: cn
topic: network-security
source: CN notes.pdf
source_pages: [69]
printed_pages: ["8.70"]
status: in_review
---

# Diffie–Hellman and RSA

Three public key algorithms are widely used: **Diffie–Hellman**, **RSA** and the **Digital Signature Algorithm (DSA)**.

## Diffie–Hellman key exchange

Diffie–Hellman was the first practical public key algorithm. It lets two strangers agree on a **shared secret key** over an open network. They then use that key for symmetric encryption. It is often used for key management in IPsec.

Its security depends on the difficulty of computing **discrete logarithms**.

![Diffie-Hellman exchange: Ana sends n, g and g to the x mod n; Brat sends g to the y mod n; both compute g to the xy mod n](./assets/diffie-hellman.svg)

1. Ana and Brat agree openly on two numbers, a large prime $n$ and a base $g$.
2. Ana picks a secret $x$ and sends $g^x \bmod n$.
3. Brat picks a secret $y$ and sends $g^y \bmod n$.
4. Ana computes $(g^y \bmod n)^x \bmod n$. Brat computes $(g^x \bmod n)^y \bmod n$.

Both get $g^{xy} \bmod n$. An eavesdropper sees $n$, $g$, $g^x \bmod n$ and $g^y \bmod n$, but not $x$ or $y$.

> **[Added]** **Example:** With $n = 23$, $g = 5$, $x = 6$ and $y = 15$, Ana sends $5^6 \bmod 23 = 8$ and Brat sends $5^{15} \bmod 23 = 19$. Ana computes $19^6 \bmod 23 = 2$, and Brat computes $8^{15} \bmod 23 = 2$.

> **[Added]** Basic Diffie–Hellman does not check who is at the other end. In a **man-in-the-middle attack**, an attacker agrees on one key with Ana and another with Brat, and reads everything that passes. Signing the exchanged values prevents this.

## RSA

RSA (Rivest, Shamir, Adleman) can both encrypt and sign. Its strength lies in the difficulty of **factoring** the product of two large primes.

### Generating the keys

1. Choose two large primes, $p$ and $q$.
2. Compute $n = p \times q$ and $\phi = (p-1)(q-1)$.
3. Choose $e$ with $1 < e < \phi$ and $\gcd(e, \phi) = 1$.
4. Find $d$ such that $e \cdot d \equiv 1 \pmod{\phi}$.

The public key is $\{e, n\}$ and the private key is $\{d, n\}$.

> **[Corrected]** The source writes the conditions as "LCD(φ, e) = 1" and "d mod φ = 1". The first is the greatest common divisor, and the second should be $e \cdot d \bmod \phi = 1$. Its worked example uses the correct conditions.

### Encryption and decryption

> **[Added]** For a message $M < n$:
>
> $$C = M^e \bmod n, \qquad M = C^d \bmod n$$

### Example

- $p = 17$ and $q = 11$, so $n = 187$ and $\phi = 16 \times 10 = 160$.
- Choose $e = 7$, since $\gcd(7, 160) = 1$.
- Look for a value of $160k + 1$ that is divisible by 7. The first, 161, works: $d = 161 / 7 = 23$.
- The keys are $\{7, 187\}$ and $\{23, 187\}$.

> **[Added]** The message $M = 88$ gives $C = 88^7 \bmod 187 = 11$, and $11^{23} \bmod 187 = 88$ recovers it.

## Key facts

- Diffie–Hellman exchanges a key. It does not encrypt messages itself.
- Diffie–Hellman relies on discrete logarithms, and RSA relies on factoring.
- In RSA, $n = pq$, $\phi = (p-1)(q-1)$ and $ed \bmod \phi = 1$.

## Commonly confused

- **The two moduli in RSA:** Messages are computed modulo $n$. The keys $e$ and $d$ are related modulo $\phi$.
- **Diffie–Hellman and RSA:** RSA can encrypt and sign. Diffie–Hellman only sets up a shared key.

## Prerequisites

- [Cryptography Basics](./cryptography-basics.md)
