# API Reference — Coy — Discover

Both `/api/*` and root-level paths (`/feed`, `/swipe`, `/matches` via Next.js rewrites) are supported.
All endpoints return `Cache-Control: no-store, no-cache, must-revalidate, private`.

---

## `GET /api/feed` (alias `GET /feed`)

Returns available profiles for the server-resolved demo user, excluding the user themselves and any already-swiped profiles, ordered deterministically by `id ASC`.

### Response `200 OK`
```json
{
  "profiles": [
    {
      "id": "profile_001",
      "name": "Aanya",
      "age": 22,
      "photoUrl": "/profiles/profile_001.svg",
      "bio": "Usually looking for good filter coffee, new playlists, and spontaneous weekend bookstore runs.",
      "city": "Bengaluru",
      "college": "Christ University",
      "interests": ["Photography", "Indie Music", "Coffee", "Travel"]
    }
  ]
}
```

---

## `POST /api/swipe` (alias `POST /swipe`)

Records a `LIKE` or `PASS` swipe for the server-resolved demo user inside an ACID transaction.

### Request Body
```json
{
  "profileId": "profile_002",
  "direction": "LIKE"
}
```

### Responses
- **`200 OK` (One-sided LIKE or PASS):**
  ```json
  {
    "success": true,
    "createdMatch": false
  }
  ```
- **`200 OK` (Idempotent replay of identical swipe):**
  ```json
  {
    "success": true,
    "createdMatch": false,
    "alreadyProcessed": true
  }
  ```
- **`201 Created` (New mutual match):**
  ```json
  {
    "success": true,
    "createdMatch": true,
    "match": {
      "id": "cm...",
      "profile": {
        "id": "profile_002",
        "name": "Rohan",
        "photoUrl": "/profiles/profile_002.svg"
      },
      "matchedAt": "2026-11-27T18:30:00.000Z"
    }
  }
  ```
- **`400 Bad Request`:** Invalid JSON, missing/empty `profileId`, invalid `direction`, self-swipe, or unexpected fields (e.g. `userId`).
- **`403 Forbidden`:** Cross-origin `Origin` header mismatch.
- **`404 Not Found`:** Target `profileId` does not exist.
- **`409 Conflict`:** Attempt to change a previously committed swipe direction.

---

## `GET /api/matches` (alias `GET /matches`)

Returns mutual matches belonging strictly to the server-resolved demo user, sorted newest-to-oldest (`createdAt DESC`).

### Response `200 OK`
```json
{
  "matches": [
    {
      "id": "cm...",
      "profile": {
        "id": "profile_002",
        "name": "Rohan",
        "age": 24,
        "photoUrl": "/profiles/profile_002.svg",
        "city": "Bengaluru",
        "college": "PES University",
        "interests": ["Cycling", "Tech", "Street Food", "Cinema"]
      },
      "matchedAt": "2026-11-27T18:30:00.000Z"
    }
  ]
}
```
