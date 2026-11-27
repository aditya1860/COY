# Testing Strategy — Coy — Discover

## Test Suites

1. **Unit Tests (`npm run test:unit` -> `tests/unit/matching.test.ts`):**
   - Canonical match-pair ordering and self-pair rejection.
   - Mutual-like truth table (`LIKE+LIKE`, `LIKE+PASS`, `PASS+LIKE`, etc.).
   - Zod `swipeRequestSchema` validation and `.strict()` identity-override rejection.
   - Explicit DTO allowlists stripping private incoming-like fields.
   - Gesture distance/velocity commitment thresholds and rotation clamping.

2. **Integration Tests (`npm run test:integration` -> `tests/integration/discover-api.test.ts`):**
   - Runs against an isolated SQLite database (`prisma/test-integration.db`) reset before each test.
   - Covers all 18 backend, transactional, concurrency, persistence, cache-header, and privacy requirements.

3. **End-to-End Tests (`npm run test:e2e` -> `tests/e2e/discover.spec.ts`):**
   - Playwright Chromium tests across `320x640`, `390x844`, `768x1024`, and `1440x900` viewports.
   - Verifies blank Home tab, Discover navigation, desktop buttons, keyboard shortcuts, mobile drag & cancellation, mutual match modal & dismissal, Matches persistence across reload, error recovery, rapid-click protection, feed exhaustion, reduced motion, zero console errors, and zero horizontal overflow.
