# Demo Script — Coy — Discover (2–3 Minute Walkthrough)

> **Preparation:** Run `npm run db:reset` before starting the recording so the deterministic seed state is fresh (`Aanya` has no incoming like; `Rohan` has a seeded incoming like).

1. **0:00 – 0:20 | Blank Home Tab & Navigation**
   - Open `http://localhost:3000`.
   - Point out the intentionally blank Home tab and the persistent two-tab bottom navigation (`Home` and `Discover`).
   - Click **Discover** to navigate to `/discover`.

2. **0:20 – 0:50 | Discover Experience & Passing**
   - Show the single active profile card (**Aanya, 22**), photo, college/city, bio, and interest chips.
   - Open browser DevTools → Network tab (`GET /api/feed`) to show the clean allowlisted JSON payload—no incoming-like flags or hidden relationship metadata.
   - Click **Pass** (or drag left / press `ArrowLeft`) on Aanya. Show `POST /api/swipe` returning `{ success: true, createdMatch: false }`.

3. **0:50 – 1:25 | Mutual Match Celebration**
   - Next card is **Rohan, 24** (who has a seeded incoming like in the server database).
   - Click **Like** (or drag right / press `ArrowRight`).
   - `POST /api/swipe` returns `createdMatch: true`, triggering the **"It's a match!"** overlay.
   - Click **View Matches** to open the Matches tab, showing Rohan at the top with his match timestamp.

4. **1:25 – 2:00 | Persistence & Privacy Verification**
   - Refresh the browser (`F5`).
   - Show that:
     1. The match celebration does **not** repeat on reload.
     2. Aanya and Rohan **never** reappear in Discover (next card is **Meera, 21**).
     3. Switching to **Matches** still shows Rohan persisted in SQLite.
   - Briefly mention **Part A** (`docs/PART_A_PRODUCT_ANALYSIS.md`) and close.
