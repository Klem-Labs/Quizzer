---
title: Multi-Datacenter and High Availability
subject: system-design
topic: monitoring-and-resilience
source: "System Design Interview (Alex Xu); Designing Data-Intensive Applications (Kleppmann)"
source_pages: ["SDI 14", "SDI 15", "SDI 16", "SDI 17", "SDI 18", "SDI 19", "SDI 20", "SDI 29", "SDI 30", "SDI 31", "DDIA 184", "DDIA 185"]
printed_pages: ["162", "163"]
status: in_review
---

# Multi-Datacenter and High Availability

> **Interview focus:** "What if an entire region goes down?" Compare active-active and active-passive, and use **RPO** and **RTO** correctly. Many candidates mix them up.

Keep one house key, and losing it locks you out. Give a spare to a neighbour and you are fine, unless the whole building burns down. Then you need a key in **another street**. High availability is about deciding how far away your spare should be.

## How much availability?

| Availability | Downtime per year | Downtime per month |
| --- | --- | --- |
| 99% | 3.65 days | 7.3 hours |
| 99.9% | 8.8 hours | 44 minutes |
| 99.99% | 53 minutes | 4.4 minutes |
| 99.999% | 5.3 minutes | 26 seconds |

**[Added]** **Parts in a row multiply.** A load balancer, app and database at 99.9% each give $0.999^3 \approx 99.7\%$. **Spares in parallel** help: two independent copies at 99% give 99.99%. Independent is the key word, as two copies in one rack share a power cable.

Each extra nine costs much more. Ask what the business really needs.

## Hunt for single points of failure

Go through the diagram and ask of each box: **what if this disappears?**

| Part | Fix |
| --- | --- |
| Load balancer | A pair with a floating IP, or a managed one |
| Web servers | At least two, stateless |
| Cache | Replicas, and a database that survives a cold cache |
| Database | A replica and automatic failover ([Replication](../distributed-data/replication.md)) |
| Queue | A replicated cluster |
| DNS | A second provider, for large sites |
| **The person** who knows how it works | Documentation and a rota |

## Zones and regions

- An **availability zone** is one or more data centers with their own power. Zones in one region are about 1 to 2 ms apart, so **synchronous** replication works.
- A **region** is a city or area. Regions are tens to hundreds of ms apart, so replication is usually **asynchronous**.

**Three zones in one region** is the right answer for most companies. Go to several regions for users far away, for laws about where data is stored, or to survive the loss of a region.

## Two regions

![DNS sends each user to the nearest healthy region, and the database replicates from one region to the other](./assets/multi-region.svg)

| | Active-passive | Active-active |
| --- | --- | --- |
| Traffic | One region, the other waits | Both serve users |
| Far users | Slow | Fast |
| Failover | Switch over, in minutes | Send traffic to the other side |
| Data conflicts | None | **Possible** if both accept writes |
| Main risk | The standby does not work when needed | Complexity |
| Capacity | The standby sits idle | Each side must be able to carry **everything** |

**[Added]** **The capacity trap:** two active regions at 70% each look efficient. If one fails, the other gets 140%. Keep each below 50%, or use three regions at 66%.

**Three hard parts of several regions:**

1. **Traffic:** geo DNS sends users to the nearest healthy region. Clients cache DNS answers, so switching takes time. See [DNS and Request Routing](../networking-and-traffic/dns-and-request-routing.md).
2. **Data:** the surviving region must already have it. Netflix replicates asynchronously across regions.
3. **Deployment:** the same version and settings everywhere, by automation.

### Where do writes go?

- **One leader region:** simple, but far users write slowly. The picture above shows this.
- **Home region per user:** Asha's data is led from Mumbai, Ben's from London. Fast and mostly free of conflicts. Often the best answer.
- **Multi-leader:** writes anywhere, with conflicts to solve ([Multi-Leader and Leaderless Replication](../distributed-data/multi-leader-and-leaderless-replication.md)).
- **Consensus across regions** (Spanner style): strongly consistent, but each write waits for another region.

## Disaster recovery: RPO and RTO

**[Added]** Picture a timeline with the disaster in the middle:

- **RPO** (recovery **point** objective) looks **back**: how much **data** may we lose? Nightly backups mean up to 24 hours.
- **RTO** (recovery **time** objective) looks **forward**: how long until we are running again?

| Strategy | RPO | RTO | Cost |
| --- | --- | --- | --- |
| Backup and restore | Hours | Hours to a day | Lowest |
| Pilot light: data replicated, servers off | Minutes | Tens of minutes | Low |
| Warm standby: a small copy is running | Seconds | Minutes | Medium |
| Active-active | Near zero | Near zero | Highest |

Different data deserves different answers. Payments need an RPO near zero. Yesterday's page views do not.

**A replica is not a backup.** `DROP TABLE` is replicated within a second. Keep backups with point-in-time recovery, in another account or region, and **practise restoring them**.

## Key facts

- Availability of parts in series multiplies, so more dependencies mean less availability.
- Redundancy helps only if the copies fail independently.
- Zones are close enough for synchronous replication. Regions usually replicate asynchronously.
- Active-passive is simpler. Active-active uses both sides but may have write conflicts.
- In active-active, each region needs spare capacity to take over.
- RPO is the acceptable data loss. RTO is the acceptable downtime.
- Backups are still needed when you have replicas.

## Commonly confused

- **RPO vs RTO:** RPO measures lost data, looking back. RTO measures time to recover, looking forward.
- **High availability vs disaster recovery:** High availability handles everyday failures automatically. Disaster recovery handles the loss of a whole site.
- **Availability zone vs region:** A zone is a separate site within a region. A region is a separate geographic area.
- **Active-passive vs active-active:** In active-passive one side waits. In active-active both serve traffic.

## Prerequisites

- [Replication](../distributed-data/replication.md)
- [DNS and Request Routing](../networking-and-traffic/dns-and-request-routing.md)
- [Reliability, Scalability and Maintainability](../system-design-foundations/reliability-scalability-maintainability.md)
