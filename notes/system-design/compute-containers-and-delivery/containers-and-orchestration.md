---
title: Containers and Orchestration
subject: system-design
topic: compute-containers-and-delivery
source: "supplemental"
source_pages: []
printed_pages: []
status: in_review
---

# Containers and Orchestration

> **Interview focus:** Container or virtual machine? What do a Pod, a Deployment and a Service do? What happens when a container crashes at 3 a.m.? This note is **[Added]**: the two source books do not cover it.

"It works on my machine" happens because your machine is not the server. A **container** packs the app **with** everything it needs, like a shipping container. The crane does not care if it holds shoes or bananas. It fits every ship.

## Virtual machine or container

| | Virtual machine | Container |
| --- | --- | --- |
| Contains | A complete guest operating system | The app and its libraries |
| Kernel | Its own | **Shared with the host** |
| Size | Gigabytes | Tens to hundreds of megabytes |
| Starts in | Tens of seconds or more | Around a second or less |
| Isolation | Strong | Weaker, since a kernel bug affects all |
| Density | Tens per host | Hundreds per host |

A container is just a **normal Linux process** with limits around it:

- **Namespaces** decide what it can **see**: its own process list, network and files.
- **Cgroups** decide how much it can **use**: CPU and memory.

Cloud providers usually run your containers **inside** small VMs, to get both speed and isolation.

## Images and layers

An **image** is the read-only recipe result. A **container** is a running copy of it. Compare a class and an object.

```dockerfile
FROM node:22-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
USER node
CMD ["node", "server.js"]
```

Each instruction makes a **layer**, and unchanged layers are reused from the cache. That is why `package.json` is copied **before** the code: when only the code changes, `npm ci` is not run again.

Good habits:

- Use a small base image, and **multi-stage builds** that leave compilers behind.
- Do not run as root.
- Never put secrets in an image. They stay in its layers even if you delete them later.
- Tag images with the commit ID, not `latest`, so you know what is running.

**Containers are temporary.** Whatever they write to their own disk disappears with them. Keep data in a database, a volume or [object storage](../databases-and-storage/object-and-blob-storage.md).

## Why an orchestrator?

One container on one machine needs only `docker run`. With 200 containers on 30 machines, who picks a machine, restarts the dead ones, rolls out new versions and connects everything? **Kubernetes** does.

The key idea is **desired state**. You do not say "start a container". You declare "there should be 3 copies". A loop compares this with reality and fixes the difference, forever, like a thermostat.

![Traffic enters through an Ingress to a Service and its Pods, while a Deployment keeps the number of Pods right](./assets/kubernetes.svg)

| Object | Job |
| --- | --- |
| **Pod** | The smallest unit: one or more containers sharing a network. Temporary, and its IP changes |
| **Deployment** | Keeps N identical Pods running, and handles rolling updates and rollbacks |
| **Service** | A **stable name and IP** in front of changing Pods, with load balancing |
| **Ingress** | Routes outside HTTP traffic by host and path, and ends TLS |
| **ConfigMap** | Settings |
| **Secret** | Sensitive settings. Only base64 by default, so turn on encryption |
| **HPA** | Horizontal Pod Autoscaler: changes the number of Pods by CPU or another metric |
| **StatefulSet** | Pods with a fixed name and their own disk, for databases |
| **Job, CronJob** | Runs once, or on a schedule |

Inside, the **control plane** has an API server, a scheduler that places Pods, controllers that run the loops, and **etcd**, which stores the desired state using [Raft](../distributed-systems-and-building-blocks/consensus-and-coordination.md). On each machine (**node**), the **kubelet** starts the containers.

## The 3 a.m. crash

1. The process dies. The kubelet restarts it. If it keeps crashing, the waits get longer (`CrashLoopBackOff`).
2. The whole machine dies. After a few minutes, its Pods are created again on other machines.
3. The Service stops sending traffic to Pods that are not ready.
4. Users notice little, **if** you ran several Pods on different machines.

**Probes** tell Kubernetes how your app feels:

| Probe | Question | If it fails |
| --- | --- | --- |
| **Liveness** | Is it stuck? | Restart it |
| **Readiness** | Can it take traffic now? | Stop sending traffic, **no** restart |
| **Startup** | Has it finished starting? | Wait before the other probes begin |

**The classic mistake:** a liveness probe that checks the database. The database slows down, all Pods are restarted together, and a small problem becomes an outage. Check the database in **readiness**, if at all.

**Requests and limits:** a *request* reserves resources and is used for placing the Pod. A *limit* is the ceiling. Above the memory limit the container is **killed** (OOMKilled). Above the CPU limit it is only slowed down.

## Do you need Kubernetes?

It is powerful and has a cost: upgrades, networking, and people who understand it. For a few services, a managed platform such as Cloud Run, ECS Fargate or a PaaS is usually better. In an interview: "I would start with managed containers, and move to Kubernetes when we have many teams and services."

## Key facts

- Containers share the host's kernel. Virtual machines each run their own.
- Namespaces limit what a container can see. Cgroups limit what it can use.
- An image is a read-only template made of cached layers, and a container is a running instance.
- Kubernetes continuously moves the actual state towards the declared state.
- A Deployment manages Pods, and a Service gives them a stable address.
- A failed liveness probe restarts the container. A failed readiness probe only removes it from traffic.
- Exceeding the memory limit kills a container. Exceeding the CPU limit slows it.

## Commonly confused

- **Image vs container:** An image is the template. A container is a running copy.
- **Docker vs Kubernetes:** Docker builds and runs containers on one machine. Kubernetes manages containers across many machines.
- **Pod vs container:** A Pod wraps one or more containers that share an address and always run together.
- **Service vs Ingress:** A Service gives Pods one internal address. An Ingress brings outside HTTP traffic to Services.
- **Liveness vs readiness:** Liveness asks whether to restart. Readiness asks whether to send traffic.

## Prerequisites

- [Stateless Compute and Scaling](./stateless-compute-and-scaling.md)
- [Proxies and Load Balancers](../networking-and-traffic/proxies-and-load-balancers.md)
- [Processes and the Process Control Block](../../os/processes/process-and-pcb.md)
