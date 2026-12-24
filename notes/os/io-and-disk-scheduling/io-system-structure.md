---
title: I/O System Structure
subject: os
topic: io-and-disk-scheduling
source: operating systems.pdf
source_pages: [80, 81]
printed_pages: ["7.81", "7.82"]
status: in_review
---

# I/O System Structure

## Design objectives

The two objectives of an OS for I/O systems are:

1. Efficiency
2. Generality

> **[Added]** Efficiency matters because most I/O devices are very slow compared with the processor and main memory. Generality means handling all devices in a uniform way.

## Logical structure of the I/O function

The three most important logical structures are:

1. Local peripheral devices
2. Communication ports
3. File system

### Local peripheral device

![User process, logical I/O, device I/O, scheduling and control, and hardware, connected in sequence](./assets/local-peripheral-device.svg)

- **Logical I/O:** Manages general I/O functions on behalf of user processes, allowing them to deal with the device in terms of a device identifier and simple commands, such as open, close, read, write.
- **Device I/O:** The requested operations and data are converted into appropriate sequences of I/O instructions, channel commands and controller orders.
- **Scheduling and control:** The actual queuing and scheduling of I/O operations occurs at this layer, as well as the control of the operations. Interrupts are handled. I/O status is collected and reported.

### Communication port

![User process, communication architecture, device I/O, scheduling and control, and hardware, connected in sequence](./assets/communication-port.svg)

Here, the communication architecture replaces logical I/O and may itself consist of a number of layers.

### File system

![User processes, directory management, file system, physical organization, device I/O, scheduling and control, and hardware, connected in sequence](./assets/file-system-structure.svg)

- **Directory management:** Here, the symbolic file names are converted to identifiers that either reference the file directly or indirectly through a file descriptor or index table.
- **File system:** This layer deals with the logical structure of files and with the operations that can be specified by users, such as open, close, read, write.
- **Physical organization:** Allocation of secondary storage space and main storage buffers is generally treated here.

## Kernel I/O subsystem

The kernel I/O subsystem provides I/O-related services. It is built on the hardware and device driver infrastructure.

One of the responsibilities of the kernel I/O subsystem is to protect itself from erroneous processes and malicious users.

Services provided by the I/O subsystem are:

1. Scheduling
2. Buffering
3. Caching
4. Spooling
5. Device reservation
6. Error handling

## Key facts

- All three structures end with device I/O, scheduling and control, and hardware. They differ in the layers above.
- Logical I/O does not deal with the details of controlling the device.

## Commonly confused

- **[Added] Buffering, caching and spooling:** a buffer may hold the only copy of data in transit. A cache holds a faster copy of data stored elsewhere. A spool holds output for a device that can serve only one job at a time, such as a printer.

## Prerequisites

None.
