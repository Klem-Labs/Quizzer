---
title: Normalization and Anomalies
subject: dbms
topic: normalization
source: dbms notes.pdf
source_pages: [48, 49]
printed_pages: ["4.49", "4.50"]
status: in_review
---

# Normalization and Anomalies

## Normalization

Database design theory includes design standards called **normal forms**. The process of making data and tables match these standards is called **normalization**. It removes redundant data from tables to improve storage efficiency, data integrity and scalability, and it removes the insertion, deletion and modification anomalies.

1. Normalization usually divides large tables into smaller, easier to maintain tables. Foreign keys connect them.
2. The tables must be rejoined each time a query needs data from several of them.
3. Data normalization is part of the database design process and is not specific to any particular RDBMS.

The normal forms, in order, are first (1NF), second (2NF), third (3NF), Boyce–Codd (BCNF), fourth (4NF) and fifth (5NF). Each represents an increasingly stringent set of rules, and assumes that the requirements of the preceding forms have been met.

Edgar F. Codd originally established 1NF, 2NF and 3NF. 3NF is widely considered to be sufficient for most applications. Most tables in 3NF are also in BCNF.

| Normal form | Requirement in addition to the previous form |
| --- | --- |
| [1NF](./first-second-and-third-normal-forms.md#first-normal-form-1nf) | No repeating groups, single values only |
| [2NF](./first-second-and-third-normal-forms.md#second-normal-form-2nf) | No partial dependency on the key |
| [3NF](./first-second-and-third-normal-forms.md#third-normal-form-3nf) | No transitive dependency |
| [BCNF](./boyce-codd-normal-form.md) | Every determinant is a candidate key |
| [4NF](./fourth-and-fifth-normal-forms.md#fourth-normal-form-4nf) | No multivalued dependencies |
| [5NF](./fourth-and-fifth-normal-forms.md#fifth-normal-form-5nf) | No cyclic (join) dependencies |

## An unnormalized table

| Title | Author 1 | Author 2 | ISBN | Subject | Pages | Publisher |
| --- | --- | --- | --- | --- | --- | --- |
| Database system concepts | Abraham Silberschatz | Henry F. Korth | 0072958863 | MySQL, Computers | 1160 | McGraw-Hill |
| OS concepts | Abraham Silberschatz | Henry F. Korth | 0471694665 | Computers | 990 | McGraw-Hill |

Problems:

1. The table is not very efficient with storage.
2. The design does not protect data integrity.
3. The table does not scale well.

## Anomalies

An **anomaly** is a variation that differs in some way from what is said to be normal, with respect to maintaining a database. The basic operations on a database are record insertion, updating and deletion. When relations are not fully normalized, these operations exhibit anomalies because of redundancy.

### Insertion anomaly

It occurs when particular attributes cannot be inserted into the database without the presence of other attributes.

**Sales**

| Sales-Rep-Id | Name | Hire-Date | Client |
| --- | --- | --- | --- |
| 1 | Ana | 1/1/2015 | Madison |
| 2 | Sudha | 2/4/2014 | Peterson |
| 3 | Joey | 3/2/2014 | John |

Client is a required field. So it is not possible to add a newly hired sales representative, for example during training, until they have been assigned at least one client.

### Deletion anomaly

It occurs when some attributes are lost because of the deletion of other attributes.

**Course**

| S No | C No | S Name | Course |
| --- | --- | --- | --- |
| S41 | C9201 | John | Sales |
| S42 | C9401 | Brat | Finance |
| S40 | C9201 | Amit | Sales |
| S43 | C9608 | Arun | Accounts |

S43 is the only student in the Accounts course. If we delete the tuple with S No = S43, we lose the data about Arun and also the data about the Accounts course (C9608).

### Updation anomaly

It occurs when one or more instances of duplicated data are updated, but not all.

Suppose we want to change the course number of Sales from C9201 to C8686 in the table above. If the tuple of S41 is updated but the tuple of S40 is not, the same course has two different course numbers and the table is inconsistent.

> **[Corrected]** The source names S43 as the tuple that is not updated. S43 takes Accounts. The other Sales student is S40.

## Lossy vs lossless decomposition

**[Added]** A decomposition of $R$ into $R_1$ and $R_2$ is **lossless** if $R_1 \bowtie R_2 = R$ with no extra (**spurious**) tuples. For binary decomposition, it is guaranteed lossless if and only if $(R_1 \cap R_2) \to R_1$ or $(R_1 \cap R_2) \to R_2$ holds (i.e. the common attributes form a super key of at least one table).

**Lossy decomposition example:** Given $R(S, P, D)$ with no FD on $D$:

| S | P | D |
| --- | --- | --- |
| S1 | P1 | D1 |
| S1 | P2 | D2 |
| S2 | P1 | D2 |

Split into $R_1(S, D) = \{(S1, D1), (S1, D2), (S2, D2)\}$ and $R_2(D, P) = \{(D1, P1), (D2, P1), (D2, P2)\}$. Natural join $R_1 \bowtie R_2$ on `D` produces **5 rows**:

| S | P | D | Status |
| --- | --- | --- | --- |
| S1 | P1 | D1 | Original |
| S1 | P1 | D2 | **Spurious** |
| S1 | P2 | D2 | Original |
| S2 | P1 | D2 | Original |
| S2 | P2 | D2 | **Spurious** |

Because `D` is not a key in either $R_1$ or $R_2$, rows sharing `D2` cross-multiply and invent two false tuples.

**Lossless decomposition example:** Given $ED(EId, EName, DId, DName)$ with $EId \to EName, DId$ and $DId \to DName$:

- Split into $ED_1(EId, EName, DId)$ and $ED_2(DId, DName)$.
- Common attribute `DId` is a key of $ED_2$ ($DId \to DName$).
- For rows `{(1, Ana, 10, CS), (2, Bala, 10, CS), (3, Sudha, 20, EE)}`, joining $ED_1 \bowtie ED_2$ returns those exact **3 rows** and zero spurious tuples.

## Key facts

- Redundancy causes insertion, deletion and updation anomalies.
- Each normal form includes the requirements of the ones before it.
- Normalization splits tables. The cost is more joins in queries.

## Commonly confused

- **Deletion and insertion anomaly:** in the first, deleting loses facts we wanted to keep. In the second, a fact cannot be stored without another one.

## Prerequisites

- [Keys](../relational-model/keys.md)
