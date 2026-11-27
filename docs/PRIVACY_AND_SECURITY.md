# Privacy & Security Architecture

## Core Privacy Guarantee

> **An incoming like must remain private unless both users have expressed interest.**

Privacy is enforced at the database query, service, and DTO serialization layers—never by hiding UI elements on the client.

## Threat Model & Controls

| Threat Vector | Control Implemented |
| :--- | :--- |
| **Network / DevTools Inspection** | `GET /api/feed` never queries incoming likes and uses an explicit allowlist serializer (`toPublicProfileDTO`). Fields such as `likedBy`, `likedCurrentUser`, `incomingLikes`, `isSecretAdmirer`, `hasLikedYou`, and `reciprocalSwipe` never appear in feed responses. |
| **Bundle / RSC Leakage** | All Prisma access, matching logic, and identity resolution live under `src/server/*` with `import "server-only"`. |
| **Identity Spoofing** | `getServerDemoUserId()` resolves the user solely from server configuration. `swipeRequestSchema` uses Zod `.strict()` to reject any client-supplied `userId` or `swiperId`. |
| **Duplicate / Concurrent Swipes** | `Swipe` enforces `@@unique([swiperId, targetId])` and `Match` enforces `@@unique([userAId, userBId])` with canonical pair ordering inside `prisma.$transaction` + `P2002` conflict handling. |
| **Conflicting Replay** | Replaying a different direction for an already-swiped profile returns `409 Conflict`. Identical replays are idempotent (`createdMatch: false`, `alreadyProcessed: true`). |
| **Cross-Origin Mutations** | `isSameOriginMutation()` rejects mismatched `Origin` headers on `POST /api/swipe` with `403`. |
| **Stale Caching** | All API routes set `dynamic = "force-dynamic"` and `Cache-Control: no-store, no-cache, must-revalidate, private`. |
| **Security Headers** | `next.config.ts` sets `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and a restrictive `Content-Security-Policy`. |

## Demo Scope Disclaimer

This assignment uses a single fixed server-side demo identity (`demo_user`) without real authentication. If deployed publicly, all visitors share the same demo database state unless per-session isolation is added. Seeded profiles and incoming likes in `prisma/seed-data.ts` are 100% fictional test fixtures.
