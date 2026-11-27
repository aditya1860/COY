<<<<<<< HEAD
# Coy — Discover

> **Assignment Notice:** This is an independent SDE internship assignment implementation inspired by Coy's privacy-first mutual-interest model. It is **not** Coy's official application.

---

## 1. Project Overview

**Coy — Discover** is a full-stack, mobile-native web application where users can browse fictional profiles one at a time, express interest (`LIKE` or `PASS`), and experience a mutual match celebration **only** when both users have liked each other.

## 2. Assignment Objective

- **Part A ([docs/PART_A_PRODUCT_ANALYSIS.md](docs/PART_A_PRODUCT_ANALYSIS.md)):** Passive product exploration of `https://app.getcoy.com` (identifying verified pre-OTP flows vs. OTP-gated surfaces) and two evidence-supported core feature recommendations.
- **Part B (This Application):** A standalone swipe-based Discover experience with an intentionally blank Home tab, persistent relational backend, transactional mutual matching, and strict server-side privacy guarantees.

## 3. Feature Summary

- **Persistent 2-Tab Navigation:** `Home` (explicitly blank per assignment specification) and `Discover` (`/discover`).
- **Discover Card Deck:** Single active profile card with photo, name, age, college/city, bio, and interest chips.
- **Mobile & Desktop Interactions:** Smooth Framer Motion drag gestures (progressive `LIKE`/`PASS` badges, rotation, velocity/distance thresholds, vertical-scroll safety), desktop `Pass`/`Like` buttons, and `←` / `→` keyboard shortcuts.
- **Mutual Match Celebration:** Accessible full-screen modal (`"It's a match!"`) triggered only upon backend confirmation; never repeats on reload or replay.
- **Matches View:** Dedicated sub-tab sorted newest-to-oldest with a clear empty state and zero incoming-like leakage.
- **Reliable Persistence & Error Recovery:** SQLite + Prisma ACID transactions, idempotent duplicate handling, `409` conflict protection, and recoverable UI error states.

## 4. Demo Visuals

Verified screenshots captured from the running application are stored in [`docs/screenshots/`](docs/screenshots/) (see also [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md)).

## 5. Technology Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript (`strict: true`)
- **Styling & Motion:** Tailwind CSS, Framer Motion, Lucide React
- **Backend & Validation:** Next.js Route Handlers, Zod (`.strict()`), `server-only`
- **Database:** Prisma ORM + SQLite (local development)
- **Testing & CI:** Vitest (unit + integration), Playwright (E2E), ESLint, Prettier, GitHub Actions

## 6. Architecture Overview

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
Persistent SQLite Database
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full Mermaid sequence diagram (one-sided `LIKE`, mutual `LIKE`, `PASS`, duplicate replay, and concurrent swipe handling) and architectural trade-offs.

## 7. Installation Instructions

```bash
npm ci
npm run db:setup
npm run dev
```

Open `http://localhost:3000` (blank Home tab) or `http://localhost:3000/discover`.

## 8. Environment Configuration

Copy `.env.example` to `.env`:

```env
DATABASE_URL="file:./dev.db"
DEMO_USER_ID="demo_user"
```

## 9. Database Initialization & Demo Reset

- **Initialize schema & seed 36 fictional profiles + 8 incoming likes:**
  ```bash
  npm run db:setup
  ```
- **Reset database to fresh deterministic demo state (development only):**
  ```bash
  npm run db:reset
  ```

> **Note:** All seeded profiles and incoming likes in `prisma/seed-data.ts` are 100% fictional test fixtures.

## 10. API Documentation

Mandatory endpoints (exposed under both `/api/*` and `/feed`, `/swipe`, `/matches`):
- `GET /api/feed` (`GET /feed`) — Returns unswiped profiles in deterministic `id ASC` order with allowlisted fields only.
- `POST /api/swipe` (`POST /swipe`) — Validates `{ profileId, direction }`, records swipe in an ACID transaction, and creates a canonical `Match` only on mutual `LIKE`.
- `GET /api/matches` (`GET /matches`) — Returns mutual matches for `demo_user` sorted newest-to-oldest.

Full request/response contracts are documented in [docs/API.md](docs/API.md).

## 11. Privacy Architecture

- **Core Rule:** Incoming likes never leave the server unless both users have liked each other.
- `src/server/*` modules enforce `import "server-only"`.
- `GET /api/feed` filters swiped profiles in SQLite and serializes via an explicit allowlist (`toPublicProfileDTO`), never querying or returning `likedBy`, `likedCurrentUser`, `incomingLikes`, `isSecretAdmirer`, `hasLikedYou`, or `reciprocalSwipe`.
- Server-side identity resolution (`DEMO_USER_ID`) rejects any client-supplied user IDs via Zod `.strict()`.
- All API responses set `Cache-Control: no-store, no-cache, must-revalidate, private`.

See [docs/PRIVACY_AND_SECURITY.md](docs/PRIVACY_AND_SECURITY.md) for the complete threat model.

## 12. Mutual Matching Algorithm

Inside `prisma.$transaction`:
1. Reject self-swipes (`400`) and verify target user exists (`404`).
2. Check existing `(swiperId, targetId)` swipe: identical replay returns `{ success: true, createdMatch: false, alreadyProcessed: true }`; conflicting direction returns `409 Conflict`.
3. Insert `Swipe`. If `PASS`, commit and return `createdMatch: false`.
4. If `LIKE`, check reciprocal `Swipe(targetId -> swiperId)`.
5. If reciprocal `LIKE` exists, compute canonical unordered pair `[min(a, b), max(a, b)]` and insert `Match` (protected by `@@unique([userAId, userBId])` and `P2002` conflict handling).

## 13. Testing Instructions

```bash
npm run typecheck
npm run lint
npm run test:unit
npm run test:integration
npm run build
npm run test:e2e
```

See [docs/TESTING.md](docs/TESTING.md) for details of each suite.

## 14. Deployment Instructions

Local SQLite (`file:./dev.db`) is intended for local development and evaluation only. **Do not** deploy writable local SQLite files to ephemeral serverless filesystems (such as Vercel).

To deploy to a hosted environment with PostgreSQL:
1. Update `datasource db { provider = "postgresql" }` in `prisma/schema.prisma`.
2. Regenerate Prisma migrations against PostgreSQL (`npx prisma migrate dev`) and commit them.
3. Configure `DATABASE_URL` and `DEMO_USER_ID` securely in your hosting provider.
4. Run `npx prisma migrate deploy && npm run db:seed` during release.

## 15. Known Limitations

- **Single Fixed Demo Identity:** Uses a single server-configured `demo_user` without authentication; in a shared public deployment, visitors share the same demo database state.
- **No Messaging/Payments:** Intentionally omitted to stay focused on the assignment scope.

## 16. Future Improvements

- Real OTP/session authentication with per-user isolation.
- Cursor-based feed pagination for large user bases.
- Rate limiting and block/report controls.
=======
# COY
>>>>>>> 1108c7c57c843b180458bd45bc14810d2e1427cb
