# 📈 Scalability Note — PrimeTrade.ai API

## Current Architecture

The current monolith is production-ready for moderate traffic. Here's how it scales:

---

## 1. Horizontal Scaling (Immediate)

The API is **stateless** — JWT is self-contained, and refresh tokens are in MongoDB. This means you can run **N instances** behind a load balancer with zero code changes.

```
                  ┌──────────────────────┐
 Client ──────▶  │  Load Balancer        │  (Nginx / AWS ALB)
                  └──────┬───────────────┘
                         │  round-robin / least-conn
             ┌───────────┼───────────┐
             ▼           ▼           ▼
         [API #1]    [API #2]    [API #3]   (Docker / K8s pods)
             └───────────┼───────────┘
                         ▼
                  ┌──────────────┐
                  │  MongoDB     │   ← shared state
                  │  (Replica    │
                  │   Set)       │
                  └──────────────┘
```

**Tools:** Docker Swarm → Kubernetes (HPA scales pods on CPU/memory).

---

## 2. Caching Layer (Redis)

Repeated reads (task lists, user profiles, admin stats) are expensive at scale. Add Redis:

```
GET /tasks → check Redis cache → HIT: return cached
                               → MISS: query MongoDB → cache result (TTL: 60s)
```

Cache invalidation strategy:
- **Write-through**: Update cache on every write
- **TTL-based**: Short TTL (30–60s) for task lists; longer for static data

**Expected impact:** 80–90% reduction in DB queries for read-heavy endpoints.

---

## 3. Microservices (Next Phase)

When the monolith becomes a bottleneck, split by domain:

```
API Gateway (Kong / Nginx)
    ├── Auth Service        → handles register/login/JWT
    ├── Task Service        → CRUD for tasks
    ├── Notification Service → emails, webhooks (async)
    └── Admin Service       → user management, analytics
```

Communication:
- **Sync**: REST or gRPC between services
- **Async**: Message queue (RabbitMQ / Kafka) for events like `task.created`, `user.registered`

---

## 4. Database Scaling

| Strategy | When to apply |
|---|---|
| **Indexes** (done ✅) | From day 1 |
| **Read replicas** | When reads dominate (90%+ read workload) |
| **MongoDB Atlas** | Managed scaling, auto-sharding |
| **Sharding** | Millions of tasks — shard by `owner` field |
| **Connection pooling** | Mongoose default pool size = 5; increase to 20+ |

---

## 5. Rate Limiting & DDoS Protection

Current: express-rate-limit (in-memory, per instance).

At scale, replace with **Redis-backed rate limiting** so limits are shared across all instances:

```js
// Use redis-rate-limit or upstash/ratelimit
const limiter = new RateLimiter({ redis: redisClient, limit: 100, window: '15m' });
```

Add Cloudflare or AWS WAF in front for DDoS protection.

---

## 6. Observability

| Concern | Tool |
|---|---|
| **Logging** | Winston → Datadog / ELK Stack |
| **Metrics** | Prometheus + Grafana |
| **Tracing** | OpenTelemetry → Jaeger |
| **Alerting** | PagerDuty / OpsGenie |
| **Uptime** | Statuspage + health endpoint |

---

## 7. CI/CD Pipeline

```
GitHub Push → GitHub Actions
    ├── Lint + Test (Jest)
    ├── Docker build + push to ECR
    └── Deploy to ECS / Kubernetes (Helm)
```

---

## 8. Estimated Capacity

| Tier | Instances | Expected RPS |
|---|---|---|
| Dev (current) | 1 | ~100 |
| Startup | 2-3 + Redis | ~2,000 |
| Growth | 5-10 + Mongo Atlas | ~10,000 |
| Scale | Microservices + K8s | 100,000+ |

---

## Summary

The project is architected for growth:
- ✅ Stateless JWT → horizontal scaling ready
- ✅ MongoDB indexes → fast queries
- ✅ Modular codebase → easy service extraction
- ✅ Docker → deploy anywhere
- 🔜 Redis caching → add when reads scale up
- 🔜 Kubernetes → add when traffic grows
- 🔜 Microservices → add when team/feature complexity grows
