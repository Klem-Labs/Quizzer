---
title: Transmission Media
subject: cn
topic: physical-layer
source: CN notes.pdf
source_pages: [10, 11]
printed_pages: ["8.11", "8.12"]
status: in_review
---

# Transmission Media

The **physical layer** transmits raw bits over a communication channel. Its design must ensure that a 1 sent by one side is received as a 1 by the other.

## Guided and unguided media

- **Guided media** carry the signal along a physical path, such as copper wire or optical fibre.
- **Unguided media** carry the signal as electromagnetic waves with no physical path, such as radio.

## Guided media

### Coaxial cable

An inner conductor, usually copper, and an outer conductor share the same axis and are separated by an insulator. A plastic jacket covers the outer conductor. The diameter is typically 0.4 to 1 inch.

### Twisted pair

Two insulated copper wires, each about 1 mm thick, are twisted together in a helix. **Twisting reduces crosstalk** between neighbouring pairs. Twisted pair is cheaper than coaxial cable, but it suffers more from noise, interference and attenuation.

### Optical fibre

Light carries the data. In simple terms, light present means 1 and light absent means 0. A glass or plastic **core** is surrounded by **cladding** with a different refractive index, and a plastic jacket protects both. The light stays in the core by **total internal reflection**.

> **[Added]** Total internal reflection requires the core to have a higher refractive index than the cladding.

- **Advantages:** Much higher bandwidth than copper, very little attenuation and no electromagnetic interference, so signals need regenerating less often.
- **Disadvantage:** The equipment at each end is expensive.

| | Twisted pair | Coaxial cable | Optical fibre |
| --- | --- | --- | --- |
| Signal | Electrical | Electrical | Light |
| Cost | Lowest | Medium | Highest |
| Bandwidth | Lowest | Medium | Highest |
| Interference | Most affected | Less affected | Not affected |

## Key facts

- Guided media have a physical path. Unguided media do not.
- Wires are twisted to reduce crosstalk.
- Optical fibre works by total internal reflection and is immune to electromagnetic interference.

## Commonly confused

- **Attenuation and interference:** Attenuation is the loss of signal strength with distance. Interference is unwanted signal added from outside.

## Prerequisites

- [OSI Reference Model](../network-fundamentals/osi-model.md)
