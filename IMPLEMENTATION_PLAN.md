# Implementation Plan — Coy — Discover

> **Note:** This is an independent SDE internship assignment implementation inspired by Coy's privacy-first mutual-interest model. It is not Coy's official application.

---

## 1. Objectives & Scope

### Part A — Product Exploration & Recommendations
- Explore `https://app.getcoy.com` via browser to document verified observations of onboarding, visual identity, trust/privacy messaging, and any OTP-gated boundaries.
- Clearly distinguish verified observations from hypotheses and pending manual OTP verification.
- Deliver `docs/PART_A_PRODUCT_ANALYSIS.md` with two evidence-supported core feature recommendations (plus a concise submission-ready summary).

### Part B — Standalone "Coy — Discover" Application
- **Blank Home Tab**: Persistent bottom navigation with `Home` (explicitly blank) and `Discover`.
- **Discover Experience**: One active profile card at a time, smooth mobile drag gestures (right = LIKE, left = PASS, progressive feedback, rotation, velocity/distance thresholds, vertical scroll safety), desktop Like/Pass buttons, keyboard shortcuts (`ArrowLeft` / `ArrowRight`), and reliable request/concurrency handling.
- **Mutual Matching**: Server-side transactional matching on mutual `LIKE` only; full-screen match celebration overlay with focus management, reduced-motion support, and no repeat celebration on reload/replay.
- **Matches View**: Secondary tab inside Discover showing only mutual matches sorted newest-to-oldest, with empty state and zero incoming-like leakage.
- **Persistence & Privacy**: Prisma + SQLite (local), server-only data access & identity resolution, explicit DTO allowlists, Zod validation, security headers, same-origin checks, and comprehensive automated testing.

---

## 2. Technology Stack

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| Framework | Next.js (App Router) + React + TypeScript (`strict: true`) | Full-stack SSR/API routes, clean routing (`/`, `/discover`, `/api/*`, plus `/feed`, `/swipe`, `/matches` rewrites) |
| Styling & Motion | Tailwind CSS + Framer Motion (`motion/react` or `framer-motion`) | Rapid token-driven responsive UI + physics-based swipe gestures & `useReducedMotion` |
| Icons | Lucide React | Crisp, lightweight icons |
| Validation | Zod | Runtime schema validation for API inputs |
| Database & ORM | Prisma ORM + SQLite (local) | Normalized relational schema, unique constraints, interactive transactions (`$transaction`) |
| Unit & Integration Tests | Vitest | Fast TypeScript-native unit & isolated SQLite integration tests |
| E2E Tests | Playwright | Cross-viewport (`320x640`, `390x844`, `768x1024`, `1440x900`) gesture, persistence, and accessibility tests |
| Code Quality | ESLint + Prettier + GitHub Actions | Automated lint, typecheck, test, and build CI pipeline |

---

## 3. Architecture & Directory Structure

Modular monolith with strict separation between client presentation/gestures and server-only business/data logic:

```text
coy-discover/
├── .github/workflows/ci.yml
├── docs/
│   ├── PART_A_PRODUCT_ANALYSIS.md
│   ├── ARCHITECTURE.md
│   ├── API.md
│   ├── PRIVACY_AND_SECURITY.md
│   ├── TESTING.md
│   ├── DEMO_SCRIPT.md
│   └── screenshots/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── public/
│   └── profiles/                  # 36+ local synthetic SVG/WebP avatars (zero external broken links)
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── feed/route.ts
│   │   │   ├── swipe/route.ts
│   │   │   └── matches/route.ts
│   │   ├── discover/page.tsx
│   │   ├── layout.tsx
│   │   ├── page.tsx               # Blank Home tab
│   │   └── globals.css
│   ├── components/
│   │   ├── discover/              # SwipeDeck, ProfileCard, SwipeActions, MatchModal, EmptyFeedState
│   │   ├── matches/               # MatchesView, MatchCard, EmptyMatchesState
│   │   ├── navigation/            # BottomNav, DiscoverSubNav
│   │   └── ui/                    # Reusable design-token primitives & error states
│   ├── hooks/                     # useDiscoverFeed, useMatches, useKeyboardSwipe
│   ├── lib/                       # gesture-thresholds.ts, utils.ts
│   ├── server/
│   │   ├── auth/demo-user.ts      # Server-only trusted demo user identity
│   │   ├── db/prisma.ts           # Server-only Prisma singleton
│   │   ├── repositories/          # user.repo.ts, swipe.repo.ts, match.repo.ts
│   │   ├── services/              # feed.service.ts, swipe.service.ts, match.service.ts
│   │   ├── serializers/           # Explicit DTO allowlists (strips private fields)
│   │   └── validators/            # Zod schemas
│   └── types/                     # Shared public DTO TypeScript interfaces
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── .env.example
├── .gitignore
├── IMPLEMENTATION_PLAN.md
├── next.config.ts                 # Rewrites /feed, /swipe, /matches -> /api/* + security headers
├── package.json
└── README.md
```

---

## 4. Database Schema (Prisma + SQLite)

### Models
1. **User**
   - `id` (`String @id`)
   - `name` (`String`)
   - `age` (`Int`)
   - `photoUrl` (`String`)
   - `bio` (`String`)
   - `city` (`String`)
   - `college` (`String?`)
   - `interests` (`String` — JSON-encoded string array for SQLite compatibility, parsed/serialized in server repository)
   - `createdAt` (`DateTime @default(now())`)

2. **Swipe**
   - `id` (`String @id @default(cuid())`)
   - `swiperId` (`String`)
   - `targetId` (`String`)
   - `direction` (`String` — `"LIKE"` | `"PASS"`, validated by Zod & service layer)
   - `createdAt` (`DateTime @default(now())`)
   - **Constraints & Indexes**:
     - `@@unique([swiperId, targetId])`
     - `@@index([swiperId, createdAt])`
     - `@@index([targetId, direction])` (fast reciprocal-like lookup)
     - Foreign keys to `User` (`onDelete: Cascade`)
     - Self-swipe prevented at service/validator layer (and SQLite check constraint in migration if supported, plus service enforcement).

3. **Match**
   - `id` (`String @id @default(cuid())`)
   - `userAId` (`String`) — canonical smaller ID (`userAId < userBId`)
   - `userBId` (`String`) — canonical larger ID
   - `createdAt` (`DateTime @default(now())`)
   - **Constraints & Indexes**:
     - `@@unique([userAId, userBId])`
     - `@@index([userAId, createdAt])`
     - `@@index([userBId, createdAt])`
     - Foreign keys to `User` (`onDelete: Cascade`)

### Seed Data Plan
- 1 logged-in demo user: `demo_user` ("Arjun", 23).
- 36 fictional adult profiles (`profile_001` through `profile_036`), ages 20–29, diverse cities/colleges, realistic varied bios, 3–4 interests each, and 36 locally generated crisp SVG/WebP portrait illustrations in `public/profiles/`.
- 8 seeded incoming `LIKE` swipes toward `demo_user`, positioned deterministically so reviewers encounter:
  - Profile 1 (`profile_001`): No incoming like (demonstrates PASS or non-matching LIKE).
  - Profile 2 (`profile_002`): Has incoming LIKE (demonstrates instant mutual match if liked!).
  - Profile 3 (`profile_003`): No incoming like.
  - Profile 4 (`profile_004`): Has incoming LIKE.
  - Remaining 6 incoming likes spread across the 36 profiles (`profile_008`, `profile_012`, `profile_017`, `profile_022`, `profile_028`, `profile_033`).

---

## 5. API Contracts

All endpoints set `Cache-Control: no-store, no-cache, must-revalidate, private` and `Pragma: no-cache`.
Both `/api/feed`, `/api/swipe`, `/api/matches` and `/feed`, `/swipe`, `/matches` (via Next.js rewrites) are supported.

1. **`GET /api/feed` (and `/feed`)**
   - Returns `{ profiles: PublicProfileDTO[] }`
   - Excludes `demo_user` and any profile with an existing `Swipe` where `swiperId = demo_user`.
   - Deterministic order: `id ASC`.
   - Allowlisted fields only: `id`, `name`, `age`, `photoUrl`, `bio`, `city`, `college`, `interests`.

2. **`POST /api/swipe` (and `/swipe`)**
   - Same-origin check for mutation safety.
   - Request body (Zod): `{ profileId: string().min(1), direction: z.enum(["LIKE", "PASS"]) }`.
   - Rejects self-swipe (`400`), unknown `profileId` (`404`), invalid payload (`400`).
   - Interactive `prisma.$transaction`:
     - Check existing swipe `(demo_user, profileId)`.
     - If exists with same direction: return `200 { success: true, createdMatch: false, alreadyProcessed: true }`.
     - If exists with different direction: return `409 { error: "Swipe already recorded with a different direction" }`.
     - Create `Swipe`.
     - If `direction === "LIKE"`, check reciprocal `Swipe(profileId, demo_user, "LIKE")`.
     - If reciprocal exists, compute canonical pair `(min, max)` and create `Match` (handling `P2002` unique constraint gracefully if concurrent).
     - Return `201` (or `200`) `{ success: true, createdMatch: true, match: { id, profile: { id, name, photoUrl }, matchedAt } }` or `{ success: true, createdMatch: false }`.

3. **`GET /api/matches` (and `/matches`)**
   - Returns `{ matches: MatchDTO[] }` sorted by `createdAt DESC`.
   - Verifies both `userAId` and `userBId` have mutual `LIKE` swipes, and returns only matches involving `demo_user`.

---

## 6. Security & Privacy Threat Model

| Risk | Mitigation |
| :--- | :--- |
| Incoming-like leakage in API/HTML/RSC props | Server-only `import "server-only"` guards on `server/*`; explicit DTO serializers; no incoming-like fields ever queried for feed or serialized to client. |
| Identity spoofing (`userId` in request body/query) | Demo user ID resolved exclusively on server (`DEMO_USER_ID`); any client-supplied user ID is ignored/rejected by strict Zod `.strict()`. |
| Duplicate swipes / race conditions | Composite `@@unique([swiperId, targetId])` & `@@unique([userAId, userBId])` + Prisma interactive transaction + `P2002` conflict handling. |
| Conflicting swipe replay | Returns HTTP `409 Conflict`; does not overwrite history. |
| Cross-origin mutation / CSRF | Same-origin `Origin`/`Host` validation on `POST /api/swipe`. |
| Stale cache leaking personalized state | `Cache-Control: no-store, private` on all API routes; `export const dynamic = "force-dynamic"`. |
| Error stack / schema leakage | Safe generic error responses (`400`, `404`, `409`, `500`); no stack traces or Prisma error internals returned. |

---

## 7. UI/UX & Testing Strategy

- **Design Tokens**: Warm off-white (`#FAF8F5`), muted rose accent (`#D95B72` / `#C4455E` for AA contrast), near-black ink (`#181516`), soft card surfaces (`#FFFFFF`), natural layered shadows, 24px card radius, `Plus Jakarta Sans` / `Inter` typography.
- **Viewports**: Tested at `320x640`, `390x844`, `768x1024`, `1440x900`.
- **Testing**:
  - **Unit**: Matching logic, canonical pair ordering, DTO serializers (verifying absence of private keys), Zod validators, gesture thresholds.
  - **Integration**: Real isolated SQLite test DB covering all 18 integration scenarios (feed filtering, persistence, idempotency, 409 conflict, concurrency, privacy, headers).
  - **E2E (Playwright)**: Blank Home, Discover navigation, desktop/keyboard/mobile drag swipes, cancellation below threshold, match celebration & dismissal, Matches view, reload persistence, feed exhaustion, empty matches, network error recovery, rapid clicks, responsive viewports, reduced motion.

---

## 8. Requirement Traceability Checklist

- [ ] Part A: Live Coy exploration & `docs/PART_A_PRODUCT_ANALYSIS.md` with 2 feature recommendations
- [ ] Blank Home tab + 2-tab persistent bottom navigation (`Home`, `Discover`)
- [ ] Discover secondary nav (`Discover`, `Matches`) + `/discover` route
- [ ] 36+ seeded fictional profiles + 8 seeded incoming likes + deterministic order
- [ ] Single active profile card + mobile drag gestures + desktop buttons + keyboard shortcuts
- [ ] Mutual match celebration modal (accessible, reduced-motion, no repeat on reload)
- [ ] Matches view (newest-first, empty state, no incoming-like leakage)
- [ ] Empty, loading, image-fallback, and recoverable network error states
- [ ] Prisma + SQLite schema, migrations, seed, and reset script
- [ ] Mandatory endpoints (`/feed`, `/swipe`, `/matches` and `/api/*`)
- [ ] Privacy-first server-only architecture & security headers
- [ ] Unit, Integration, and Playwright E2E tests passing
- [ ] CI workflow (`.github/workflows/ci.yml`), `README.md`, `docs/*`, screenshots, and `DEMO_SCRIPT.md`
