# Protection and Security Quiz: Medium

Interview preparation quiz based on the [Protection and Security notes](../../../notes/os/protection-and-security/).

- **Part A:** 12 multiple-choice questions, one correct option each, 1 mark each.
- **Part B:** 3 interview questions to answer aloud, 4 marks each.
- **Suggested time:** 30 minutes.

## Part A: Multiple choice

### Question 1

A batch-processing process needs read access to `report.csv` during its entire run, and write access to `temp.log` only during startup. Under the need-to-know principle, how should its access rights be managed?

- A. Grant read and write rights on both files for the whole run to avoid permission changes
- B. Grant only the rights it currently requires to complete its task, limiting damage if it becomes faulty
- C. Grant ownership of both files so the process can manage its own access matrix entry
- D. Store both files in the same protection domain so every user can read them by default

<details>
<summary>Answer</summary>

**B.** The need-to-know principle limits a process to the resources it currently requires, reducing the damage a faulty process can cause.

A and C grant more privilege than needed. D conflates domains with public read access.

Notes: [Protection Domains and the Access Matrix](../../../notes/os/protection-and-security/protection-domains.md)

</details>

### Question 2

An operating system decomposes the access matrix by **columns** to store permissions. What structure does this produce, and how does it support lookup?

- A. Capability tickets, grouped per user to show every object a user can access
- B. Protection domains, stored in user-writable memory for fast switching
- C. Access control lists, grouped per object to show which subjects have rights on it
- D. Audit logs, grouped per action to trace changes to an entity

<details>
<summary>Answer</summary>

**C.** Decomposing the access matrix by columns yields access control lists (ACLs), one per object.

A describes row decomposition (capability tickets). B is wrong because tickets must be kept inaccessible to users, and domains are sets of `<object-name, rights-set>` pairs. D describes accountability records.

Notes: [Protection Domains and the Access Matrix](../../../notes/os/protection-and-security/protection-domains.md)

</details>

### Question 3

Why must capability tickets be stored in a region of memory that users cannot access directly?

- A. To prevent users from forging or altering their own access rights
- B. To allow default rights to be assigned to unlisted users
- C. To ensure objects are deleted automatically when a process exits
- D. To let processes share the same matrix column without locking

<details>
<summary>Answer</summary>

**A.** Capability tickets represent a user's authorized rights; if users could modify them, they could grant themselves unauthorized access.

B is a feature of ACLs. C and D are unrelated to protecting ticket integrity.

Notes: [Protection Domains and the Access Matrix](../../../notes/os/protection-and-security/protection-domains.md)

</details>

### Question 4

A payroll database is updated correctly by an authorized clerk, and the update is not leaked to outsiders. However, the system fails to record which clerk submitted the change. Which security objective is primarily violated?

- A. Confidentiality
- B. Integrity
- C. Availability
- D. Accountability

<details>
<summary>Answer</summary>

**D.** Accountability requires that actions of an entity can be traced uniquely to that entity.

Confidentiality concerns unauthorized disclosure, integrity concerns improper modification, and availability concerns timely and reliable access.

Notes: [Security Objectives](../../../notes/os/protection-and-security/security-objectives.md)

</details>

### Question 5

A student's exam grades are viewed by an unauthorized person, and then altered without permission. Which pair of objectives from the CIA triad is broken, in that order?

- A. Availability, then confidentiality
- B. Confidentiality, then integrity
- C. Integrity, then authenticity
- D. Confidentiality, then accountability

<details>
<summary>Answer</summary>

**B.** Unauthorized viewing violates confidentiality; unauthorized modification violates integrity.

A swaps in availability. C and D include objectives outside the core CIA triad and mislabel the actions.

Notes: [Security Objectives](../../../notes/os/protection-and-security/security-objectives.md)

</details>

### Question 6

Even though messages between two offices are encrypted, an observer tracks who communicates with whom, how often, and the length of each message. Which attack is this?

- A. Traffic analysis (a passive attack)
- B. Interception (an active attack)
- C. Replay (an active attack)
- D. Falsification (a passive attack)

<details>
<summary>Answer</summary>

**A.** Traffic analysis monitors communication patterns without altering data, making it a passive attack.

B and D misclassify passive/active categories. C is an active attack involving retransmission of captured data.

Notes: [Threats, Attacks and Assets](../../../notes/os/protection-and-security/threats-and-attacks.md)

</details>

### Question 7

A contractor signs a digital approval and later falsely denies ever submitting it. Under the threat taxonomy, which attack and threat category apply?

- A. Masquerade, under usurpation
- B. Repudiation, under deception
- C. Inference, under unauthorized disclosure
- D. Obstruction, under disruption

<details>
<summary>Answer</summary>

**B.** Repudiation is falsely denying responsibility for an act, which falls under deception.

Masquerade poses as an authorized entity. Inference deduces sensitive data indirectly. Obstruction hinders system service delivery.

Notes: [Threats, Attacks and Assets](../../../notes/os/protection-and-security/threats-and-attacks.md)

</details>

### Question 8

How do passive and active attacks primarily differ in terms of difficulty and best defence?

- A. Passive attacks are hard to detect, so prevention is preferred; active attacks are hard to prevent, so detection and recovery are key
- B. Passive attacks alter data, so recovery is preferred; active attacks only monitor data, so encryption is preferred
- C. Both are equally easy to detect using basic audit logs
- D. Active attacks cannot affect communication lines, only local hardware

<details>
<summary>Answer</summary>

**A.** Passive attacks do not modify data, so they are difficult to detect and best countered by prevention. Active attacks are difficult to prevent completely, so detection and recovery are essential.

B reverses the two. C and D contradict the properties of network attacks.

Notes: [Threats, Attacks and Assets](../../../notes/os/protection-and-security/threats-and-attacks.md)

</details>

### Question 9

An employee uses their own legitimate account to access confidential records they are not authorized to read. How is this intruder classified?

- A. Masquerader
- B. Misfeasor
- C. Clandestine user
- D. External hacker

<details>
<summary>Answer</summary>

**B.** A misfeasor is a legitimate user who accesses unauthorized resources or misuses granted privileges.

A masquerader is an unauthorized outsider using someone else's account. A clandestine user seizes supervisory control to evade auditing.

Notes: [Intruders](../../../notes/os/protection-and-security/intruders.md)

</details>

### Question 10

What distinguishes a clandestine user from a masquerader and a misfeasor?

- A. A clandestine user can only be an insider
- B. A clandestine user seizes supervisory control to evade auditing and access controls
- C. A clandestine user steals credentials purely for status rather than financial gain
- D. A clandestine user never accesses protected files

<details>
<summary>Answer</summary>

**B.** A clandestine user gains supervisory control and uses it to suppress audit collection or evade controls, and may be either an insider or an outsider.

A is incorrect because outsiders can also be clandestine users. C confuses intruder categories with motivation.

Notes: [Intruders](../../../notes/os/protection-and-security/intruders.md)

</details>

### Question 11

Which statement accurately contrasts a virus with a worm?

- A. A virus requires a host program and replicates; a worm is independent and replicates across network connections
- B. A virus does not replicate; a worm requires a host program
- C. Both are non-replicating programs triggered by a predefined condition
- D. A worm only executes when a user opens an apparently useful program

<details>
<summary>Answer</summary>

**A.** Both replicate, but a virus needs a host program to infect whereas a worm spreads independently across networks.

B reverses their properties. C describes logic bombs and backdoors. D describes a Trojan horse.

Notes: [Malicious Software](../../../notes/os/protection-and-security/malware.md)

</details>

### Question 12

How does a metamorphic virus differ from a polymorphic virus?

- A. A metamorphic virus does not have an infection mechanism
- B. A polymorphic virus changes its appearance on each infection, while a metamorphic virus rewrites its code body and may alter behaviour
- C. A polymorphic virus cannot execute a payload
- D. A metamorphic virus is classified as mobile code rather than malware

<details>
<summary>Answer</summary>

**B.** Polymorphic viruses change how they look each time they infect, whereas metamorphic viruses rewrite themselves completely and may change behaviour.

A and C are false because both are still viruses with infection mechanisms and payloads. D is wrong because mobile code is not inherently malicious.

Notes: [Malicious Software](../../../notes/os/protection-and-security/malware.md)

</details>

## Part B: Interview questions

Answer each one aloud in about two minutes before you open the answer. Give yourself one mark per point covered.

### Question 13

Compare access control lists (ACLs) and capability tickets using the access matrix model. When is each easier to manage?

<details>
<summary>Marking points</summary>

1. **Matrix decomposition:** ACLs split the access matrix by columns (per object); capability tickets split it by rows (per subject).
2. **Revocation and per-object review:** ACLs make it easy to check or revoke who can access a given resource because all entries for that object sit together.
3. **Per-user review and default rights:** capability tickets make it easy to see what a user can access, while ACLs support default rights for unlisted users.
4. **Protection requirement:** capability tickets must be stored in memory inaccessible to users so they cannot be forged or modified.

**Likely follow-up:** "How do protection domains relate to the principle of least privilege?" A domain defines the `<object-name, rights-set>` pairs a process can use, and least privilege keeps that set minimal for the current task.

</details>

### Question 14

An organization wants to protect its networked systems against both passive and active attacks. Explain why a single control cannot fully solve both, and outline the defensive focus for each.

<details>
<summary>Marking points</summary>

1. **Passive attacks:** monitor transmissions without altering data (release of message contents, traffic analysis). They are hard to detect, so prevention such as encryption is the main focus.
2. **Traffic analysis nuance:** encrypting contents hides the message, though metadata patterns (who, how often, length) remain observable.
3. **Active attacks:** modify data or create false streams (replay, masquerade, modification, denial of service). They are hard to prevent absolutely, so detection and recovery are central.
4. **Objectives protected:** passive attacks mainly threaten confidentiality, while active attacks threaten integrity and availability.

**Likely follow-up:** "Why is accountability helpful when active attacks occur?" Unique tracing of actions helps detect, attribute, and recover from unauthorized changes or repudiation.

</details>

### Question 15

How would you explain the main categories of malware and intruders to a junior engineer setting up system defences?

<details>
<summary>Marking points</summary>

1. **Malware dimensions:** classify malware by host dependence (needs host vs independent) and replication (replicating vs non-replicating).
2. **Key examples:** viruses (host, replicates), worms (independent, replicates), logic bombs/backdoors/Trojan horses (host, non-replicating), and bots (independent, may replicate).
3. **Virus structure and phases:** parts are infection mechanism, trigger, and payload; phases are dormant, propagation, triggering, and execution.
4. **Intruder types:** masqueraders (outsiders using stolen accounts), misfeasors (insiders misusing legitimate access), and clandestine users (evading auditing through supervisory control).

**Likely follow-up:** "Why is mobile code listed alongside malware even though it is not harmful by itself?" Because it can run unchanged across heterogeneous platforms, so it can act as a carrier for malicious software.

</details>

## Scoring

Part A is worth 12 marks and Part B is worth 12 marks.

| Score | Suggested next step |
| --- | --- |
| 20–24 | Move on to harder problems |
| 14–19 | Reread the notes linked from the questions you missed |
| Below 14 | Reread the topic, then redo the worked examples by hand |
