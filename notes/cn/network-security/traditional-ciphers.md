---
title: Traditional Ciphers
subject: cn
topic: network-security
source: CN notes.pdf
source_pages: [67, 68]
printed_pages: ["8.68", "8.69"]
status: in_review
---

# Traditional Ciphers

Traditional ciphers work on characters. There are two kinds:

- **Substitution** ciphers replace each symbol with another. The order of the symbols stays the same.
- **Transposition** ciphers keep the symbols but change their order.

## Substitution ciphers

### Monoalphabetic

Each plaintext letter always becomes the same ciphertext letter, wherever it occurs. The relationship is **one-to-one**.

In the **Caesar cipher**, every letter is shifted by a fixed number of places, 3 in the original:

| Plaintext | c | o | r | r | u | p | t |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Ciphertext | F | R | U | U | X | S | W |

> **[Corrected]** The source gives the ciphertext as ETUUXSW. A shift of 3 turns c into F and o into R.

> **[Added]** A shift cipher has only 25 useful keys, so all of them can be tried. A general monoalphabetic cipher has $26!$ keys.

A large number of keys does not make a monoalphabetic cipher safe, because letter frequencies survive. An attacker matches the most common ciphertext letters with E, T, O and A, then looks for common pairs (TH, IN, ER) and triples (THE, ING, AND).

### Polyalphabetic

The same plaintext letter can become different ciphertext letters in different positions. The relationship is **one-to-many**. The text is divided into groups, and a set of keys is used in turn. This hides letter frequencies better.

> **[Added]** The Vigenère cipher is the best-known example. With the key `KEY`, the shifts 10, 4 and 24 repeat along the text.

## Transposition ciphers

In a **columnar transposition**, the key is a word with no repeated letters. The columns are numbered by the alphabetical order of the key's letters. The plaintext is written in rows under the key and read out column by column, in number order. Padding fills the last row.

**Example:** The key is `NETWORKS`, and the plaintext is "transfer ten million dollars to my account".

| N | E | T | W | O | R | K | S |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **3** | **1** | **7** | **8** | **4** | **5** | **2** | **6** |
| t | r | a | n | s | f | e | r |
| t | e | n | m | i | l | l | i |
| o | n | d | o | l | l | a | r |
| s | t | o | m | y | a | c | c |
| o | u | n | t | a | b | c | d |

The letters `abcd` at the end are padding. Reading column 1 first gives `rentu`, then column 2 gives `elacc`, and so on:

`rentuelaccttososilyafllabrircdandonnmomt`

> **[Added]** A transposition cipher leaves the letter frequencies unchanged. If they match normal English, the cipher is probably a transposition.

## Key facts

- Substitution changes the letters. Transposition changes their order.
- Monoalphabetic ciphers fall to frequency analysis.
- Polyalphabetic ciphers map one letter to several.

## Commonly confused

- **Monoalphabetic and polyalphabetic:** The question is whether one letter always gets the same substitute.
- **Number of keys and strength:** A monoalphabetic cipher has $26!$ keys, yet it is easy to break.

## Prerequisites

- [Cryptography Basics](./cryptography-basics.md)
