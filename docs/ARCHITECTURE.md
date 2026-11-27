# Architecture — Coy — Discover

## Overview

**Coy — Discover** is structured as a modular Next.js App Router monolith with strict separation between client presentation/gestures and server-only business rules, matching logic, and database access.

```text
User Interface (React + Framer Motion + Tailwind)
      │
Next.js Route Handlers (/api/feed, /api/swipe, /api/matches; rewrites /feed, /swipe, /matches)
      │
Validation (Zod .strict()) & Explicit DTO Allowlist Serialization
      │
Swipe, Feed & Matching Services (Transactional Business Rules)
      │
Prisma ORM Data Access (Server-Only)
      │
Persistent SQLite Database (Local) / PostgreSQL (Optional Production)
```

## Sequence Diagram: Swipe & Mutual Matching Flows

```mermaid
sequenceDiagram
    autonumber
    participant UI as Client UI
    participant API as POST /api/swipe
    participant Svc as Swipe Service (Tx)
    participant DB as SQLite / Prisma

    Note over UI,DB: 1. One-sided LIKE
    UI->>API: { profileId: "profile_001", direction: "LIKE" }
    API->>Svc: processSwipe(demo_user, profile_001, LIKE)
    Svc->>DB: Check existing swipe & create Swipe(LIKE)
    Svc->>DB: Check reciprocal LIKE(profile_001 -> demo_user) -> None
    Svc-->>API: { success: true, createdMatch: false }
    API-->>UI: 200 OK (advance card, no match)

    Note over UI,DB: 2. Mutual LIKE
    UI->>API: { profileId: "profile_002", direction: "LIKE" }
    API->>Svc: processSwipe(demo_user, profile_002, LIKE)
    Svc->>DB: Create Swipe(LIKE)
    Svc->>DB: Check reciprocal LIKE(profile_002 -> demo_user) -> Found!
    Svc->>DB: Create canonical Match(demo_user, profile_002)
    Svc-->>API: { success: true, createdMatch: true, match: {...} }
    API-->>UI: 201 Created -> Show "It's a match!" overlay

    Note over UI,DB: 3. PASS (even if reciprocal LIKE exists)
    UI->>API: { profileId: "profile_004", direction: "PASS" }
    API->>Svc: processSwipe(demo_user, profile_004, PASS)
    Svc->>DB: Create Swipe(PASS) (no reciprocal check)
    Svc-->>API: { success: true, createdMatch: false }
    API-->>UI: 200 OK (never creates a match)

    Note over UI,DB: 4. Duplicate Identical Swipe / 5. Concurrent Requests
    UI->>API: Replay { profileId: "profile_002", direction: "LIKE" }
    API->>Svc: processSwipe(...)
    Svc->>DB: Unique constraint / existing swipe check
    Svc-->>API: { success: true, createdMatch: false, alreadyProcessed: true }
    API-->>UI: 200 OK (idempotent; no duplicate swipe or match)
```

## Key Architectural Trade-Offs

1. **Why SQLite for local development:** Zero external infrastructure, single-file durability, full ACID transactions, and instant reproducible setup (`npm run db:setup`) for reviewers. For serverless deployments with ephemeral filesystems (e.g., Vercel), migrate to PostgreSQL by updating `datasource db { provider = "postgresql" }` in `prisma/schema.prisma`, regenerating migrations (`prisma migrate dev`), and provisioning a managed Postgres instance.
2. **Why a modular monolith is sufficient:** The assignment scope has three cohesive endpoints and a single relational database. Splitting into microservices would add network latency, distributed transaction complexity, and operational overhead without benefit.
3. **Why mutual matching occurs server-side:** Clients can inspect network traffic, bundle code, and React state. Evaluating reciprocal likes inside a server-side database transaction guarantees incoming likes remain invisible until both users express interest.
4. **Why incoming likes never enter frontend state:** Even "hidden" or encrypted flags in client props can be inspected in DevTools or React fiber trees. The feed DTO physically omits all relationship metadata.
5. **How duplicate matches are prevented:** Canonical unordered pair ordering (`min(a,b), max(a,b)`) combined with `@@unique([userAId, userBId])` in SQLite/Prisma and `P2002` conflict handling inside interactive `$transaction` blocks.
6. **Evolving to an authenticated multi-user system:** Replace `getServerDemoUserId()` with verified session/JWT middleware (e.g., phone OTP + HTTP-only secure cookies), add rate limiting, per-user cursor pagination, and abuse/block filtering.
