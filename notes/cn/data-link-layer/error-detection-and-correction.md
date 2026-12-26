---
title: Error Detection and Correction
subject: cn
topic: data-link-layer
source: CN notes.pdf
source_pages: [13, 14]
printed_pages: ["8.14", "8.15"]
status: in_review
---

# Error Detection and Correction

## Types of errors

- **Single-bit error:** Exactly one bit of the data unit changes.
- **Burst error:** Two or more bits of the data unit change.

> **[Added]** The length of a burst is measured from the first damaged bit to the last. Some bits in between may be correct. For example, sent `01001101` and received `01110001` gives a burst of length 4, from bit 3 to bit 6.

## Approaches

- **Forward error correction (FEC):** The sender adds enough redundant data for the receiver to rebuild the original.
- **Automatic repeat request (ARQ):** The receiver only detects the error, and the damaged data is sent again.

## Parity bit

A **parity bit** is an error-detecting code. One bit is added to an $n$-bit data word to make a code word of $n+1$ bits.

- **Even parity:** The total number of 1s in the code word is even.
- **Odd parity:** The total number of 1s in the code word is odd.

For data `1011`, which has three 1s, the even-parity code word is `10111` and the odd-parity code word is `10110`.

With even parity, the receiver XORs all the bits of the code word. The result is called the **syndrome**. A syndrome of 0 means that no error was detected.

> **[Added]** A single parity bit detects any odd number of errors. It misses any even number, and it cannot correct errors.

The even-parity bit for data bits $X, Y, Z$ is $X \oplus Y \oplus Z$.

## Hamming code

A Hamming code adds $k$ parity bits to $n$ data bits. Bit positions are numbered from 1 to $n+k$. Positions that are **powers of 2** (1, 2, 4, 8, ...) hold parity bits, and the others hold data.

> **[Added]** To correct any single-bit error, $k$ must satisfy $2^k \ge n + k + 1$. For 8 data bits, $k = 4$, since $2^4 = 16 \ge 13$. For 4 data bits, $k = 3$.

Each parity bit covers the positions whose binary number contains that power of 2:

| Parity bit | Positions covered (12-bit word) |
| --- | --- |
| P1 | 1, 3, 5, 7, 9, 11 |
| P2 | 2, 3, 6, 7, 10, 11 |
| P4 | 4, 5, 6, 7, 12 |
| P8 | 8, 9, 10, 11, 12 |

### Example

Encode the data `11000100` with even parity.

| Position | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Content | P1 | P2 | 1 | P4 | 1 | 0 | 0 | P8 | 0 | 1 | 0 | 0 |

- P1 = XOR of bits 3, 5, 7, 9, 11 = $1 \oplus 1 \oplus 0 \oplus 0 \oplus 0 = 0$
- P2 = XOR of bits 3, 6, 7, 10, 11 = $1 \oplus 0 \oplus 0 \oplus 1 \oplus 0 = 0$
- P4 = XOR of bits 5, 6, 7, 12 = $1 \oplus 0 \oplus 0 \oplus 0 = 1$
- P8 = XOR of bits 9, 10, 11, 12 = $0 \oplus 1 \oplus 0 \oplus 0 = 1$

The code word is `001110010100`.

> **[Corrected]** The source says that XOR gives 0 for an odd number of 1s and 1 for an even number. It is the other way round: XOR gives 1 for an odd number of 1s and 0 for an even number.

### Checking

The receiver recomputes each check over all the positions it covers, including the parity bit. The result, read as $C_8C_4C_2C_1$, is 0000 if no error is detected.

> **[Added]** If one bit is wrong, $C_8C_4C_2C_1$ is the binary number of its position. The receiver corrects it by flipping that bit. If bit 5 of the word above is flipped, the checks give $0101 = 5$.

> **[Added]** To detect up to $d$ errors, a code needs a minimum Hamming distance of $d+1$. To correct up to $t$ errors, it needs $2t+1$.

## Cyclic redundancy check

> **[Added]** The source mentions the CRC only as a frame field. A **CRC** treats the data as a polynomial. With a generator of degree $r$, the sender appends $r$ zeros to the data, divides by the generator using modulo-2 (XOR) division, and replaces the zeros with the $r$-bit remainder. The receiver divides the whole frame by the same generator. A nonzero remainder means there was an error.
>
> For data `1101` and generator `1011` ($x^3 + x + 1$), dividing `1101000` gives the remainder `001`, so the frame sent is `1101001`.
>
> A CRC with $r$ check bits detects every burst of length up to $r$, provided the generator has a constant term of 1.

## Key facts

- A single parity bit detects an odd number of bit errors and corrects none.
- Hamming parity bits sit at positions that are powers of 2.
- A nonzero Hamming check value gives the position of a single wrong bit.
- Correcting a single error in $n$ data bits needs $2^k \ge n + k + 1$.

## Commonly confused

- **Detection and correction:** Detection only reports that something is wrong. Correction needs more redundancy, because it must also find which bit is wrong.
- **FEC and ARQ:** FEC repairs the data at the receiver. ARQ asks for it again.

## Prerequisites

- [Framing](./framing.md)
