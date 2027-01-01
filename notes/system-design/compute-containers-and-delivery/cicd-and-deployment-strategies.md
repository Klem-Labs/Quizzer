---
title: CI/CD and Deployment Strategies
subject: system-design
topic: compute-containers-and-delivery
source: "supplemental"
source_pages: []
printed_pages: []
status: in_review
---

# CI/CD and Deployment Strategies

> **Interview focus:** "How do you release without downtime, and how do you go back?" Compare rolling, blue-green and canary, and explain how to **rename a column** safely. This note is mostly **[Added]**.

Changing the engine of a car is easy in a garage. We have to do it while driving. The trick is to change **small parts, often**, and to be able to put the old part back in seconds.

## The pipeline

**Continuous integration (CI):** everybody merges small changes often, and each one is built and tested automatically. **Continuous delivery:** every good build **can** be released by pressing a button. **Continuous deployment:** it is released **without** the button.

| Stage | What happens |
| --- | --- |
| 1. Commit | A push starts the pipeline |
| 2. Check | Lint, types, unit tests. Should take minutes |
| 3. Build | Create **one** artifact, such as a container image tagged with the commit |
| 4. Test deeper | Integration tests, security scan |
| 5. Staging | Deploy the same artifact, run smoke tests |
| 6. Production | Release gradually and watch |

**Build once, deploy many.** The exact image tested in staging goes to production. Only the **configuration** differs. If you rebuild, you are releasing something nobody tested.

**The test pyramid:** many fast unit tests, fewer integration tests, very few end-to-end tests.

## Deployment strategies

![Rolling replaces servers in steps, blue-green switches all traffic at once, and canary increases the share slowly](./assets/deployment-strategies.svg)

| | Rolling | Blue-green | Canary |
| --- | --- | --- | --- |
| How | Replace a few servers at a time | Two full environments, switch the traffic | Send 1%, then 10%, then all |
| Users hit by a bug | Growing share | **All**, at the switch | **Few** |
| Rollback | Minutes (roll again) | **Seconds** (switch back) | Seconds (send 0%) |
| Extra cost | Almost none | Double, for a while | Small |
| Needs | Old and new run together | Two environments | Good [metrics](../monitoring-and-resilience/monitoring-and-observability.md) |
| Typical use | The default | Big or risky releases | Large sites |

- **Recreate:** stop the old, start the new. Simple, with downtime. Fine for internal tools.
- **Shadow** (dark launch): copy real traffic to the new version and **throw away its answers**. Great for testing speed or a rewrite. Make sure it does not send real emails or charge cards.

**A canary without metrics is only a slow rollout.** Decide the rules in advance: "if the error rate is 1 point above the old version for 5 minutes, roll back automatically." And send enough traffic: with 100 requests, you cannot see a 0.5% problem.

## Feature flags

A **feature flag** is an `if` you can change without deploying:

```js
if (flags.isOn("new-checkout", user)) renderNewCheckout();
else renderOldCheckout();
```

It separates **deploying** (the code is on the servers) from **releasing** (users see it). You can turn a feature on for staff, then for 5%, and switch it off in seconds. Delete old flags, or the code becomes a maze.

## Changing the database without downtime

During a rollout, **old and new code run at the same time** on **one** database. So each schema change must work with both. Renaming a column directly breaks the old code at once.

Use **expand and contract**. To rename `name` to `full_name`:

1. **Expand:** add the column `full_name`, empty and nullable.
2. **Write both:** deploy code that writes both and still reads `name`.
3. **Backfill:** copy old rows in small batches, not in one giant update.
4. **Read new:** deploy code that reads `full_name`.
5. **Contract:** stop writing `name`, and some days later drop it.

Each step can be undone. It takes days, not minutes, and that is normal.

More traps:

- Adding an index can block writes. In PostgreSQL, use `CREATE INDEX CONCURRENTLY`.
- Code rolls back easily. **Data does not.** Never drop a column in the same release that stops using it.
- API and message formats need the same care ([Encoding and Schema Evolution](../apis-and-communication/encoding-and-schema-evolution.md)).

## When it goes wrong

**Roll back first, investigate later.** Users do not care about the cause. Rolling **forward** with a fix is right only if going back is impossible, for example after a data change.

**DORA metrics** are the usual way to describe how well a team delivers: how often it deploys, how long a change takes, how many changes fail, and how quickly it recovers. Good teams are fast **and** stable, because small changes are safer.

Secrets in a pipeline deserve care: short-lived credentials, least privilege, and nothing printed in logs.

## Key facts

- CI builds and tests every change. Continuous delivery keeps each build ready to release.
- Build one artifact and promote the same one through all environments.
- Rolling deployment replaces servers gradually and is the common default.
- Blue-green switches all traffic at once and can switch back in seconds.
- A canary sends a small share of traffic to the new version and watches the metrics.
- Feature flags separate deployment from release.
- Expand and contract changes a schema in steps that old and new code can both use.

## Commonly confused

- **Continuous delivery vs continuous deployment:** In delivery, a person decides when to release. In deployment, every passing change goes out automatically.
- **Blue-green vs canary:** Blue-green moves everyone at once. Canary moves users little by little.
- **Canary vs A/B test:** A canary asks "is it safe?" An A/B test asks "do users like it better?"
- **Deploy vs release:** Deploying puts code on servers. Releasing lets users see it.
- **Rollback vs roll forward:** Rollback returns to the old version. Roll forward ships a new fix.

## Prerequisites

- [Stateless Compute and Scaling](./stateless-compute-and-scaling.md)
- [Containers and Orchestration](./containers-and-orchestration.md)
- [Encoding and Schema Evolution](../apis-and-communication/encoding-and-schema-evolution.md)
