# Camera-First — Architecture (Phase 0)

## Data model — the 16 tables

| # | Table | Group | Notes |
|---|---|---|---|
| 1 | `users` | Identity | Clerk-backed; no credentials stored. Durable counter columns. Soft-delete via `deleted_at`. |
| 2 | `phone_registrations` | Identity | One phone = one account. Salted hash only; permanently spent after soft-delete. |
| 3 | `devices` | Identity | FCM push tokens. |
| 4 | `invites` | Identity | Invite-only campus launch. |
| 5 | `media` | Content | Canonical uploaded object. `source` camera-only. Backend extracts technical metadata. `status`: pending→processing→ready. |
| 6 | `drafts` | Content | Strict media tray, no caption. Expires at 35 days. |
| 7 | `draft_media` | Content | Composite PK `(draft_id, media_id)` + ordered `position`. |
| 8 | `posts` | Content | Caption editable (`edited_at`). Durable `like_count`/`comment_count`. |
| 9 | `post_media` | Content | Composite PK. Per-media capture `lat/lng` + `captured_at` (clubbed posts mix locations). |
| 10 | `follows` | Social | Composite PK. `pending`/`accepted` gates private accounts. |
| 11 | `likes` | Social | Composite PK. **Hard delete** on unlike. |
| 12 | `comments` | Social | Editable. |
| 13 | `blocks` | Social | Composite PK. |
| 14 | `notifications` | Discovery | Activity feed. Partial index on unread. |
| 15 | `reports` | System | Moderation; targets exactly one of post/user (CHECK). |
| 16 | `ads` | System | Story-style platform ads, always labeled "Ad". |

Constraints Prisma can't express live in `apps/api/prisma/sql/02_constraints.sql`: the camera-only CHECK, no-self-follow/block, non-negative counters/positions, valid coordinate ranges, single-target reports, and partial indexes (active usernames, published posts, pending follows, unread notifications, live phone registrations, due drafts, live ads).

## Upload & publish flow

```
CAPTURE (vision-camera, in-app only)
   │  local file URI + GPS + timestamp → draft tray (Zustand)
   ▼
REQUEST UPLOAD                POST /v1/media/request-upload
   │  validates camera-only source + size ceiling
   │  creates media row (status=pending), returns presigned PUT
   ▼
DIRECT UPLOAD                 client → S3 drafts bucket (bytes never touch API)
   ▼
BACKEND EXTRACTION            S3 event → Lambda (sharp/ffprobe)
   │  writes width/height/duration, status → ready   (canonical)
   ▼
PUBLISH                       DB-first: create post + post_media rows,
   │                          THEN S3 CopyObject drafts→posts bucket
   ▼                          (post-side orphans structurally impossible)
LIVE POST                     feed reads via CloudFront CDN URLs
```

Drafts are never deleted at publish. They expire at 35 days (BullMQ sweep); S3 objects are cleaned at 36 days via lifecycle rules.

## Counters (three tiers)

1. **Truth** — join tables (`likes`, `follows`, …). A `COUNT(*)` is always correct.
2. **Durable fallback** — `*_count` columns on `users`/`posts`, kept non-negative by CHECK. Survives a Redis flush.
3. **Fast read** — Redis `INCR`/`DECR` keys (`post:{id}:likes`, …) read on the hot path.

Reconciliation jobs periodically recompute tiers 2 & 3 from tier 1.

## Design system token chain (`packages/ui`)

One-way dependency — a rebrand changes one file and propagates everywhere:

```
palette.ts        raw color ramps (brand = placeholder blue)
   ▼
colors.ts         semantic tokens, light + dark schemes
   ▼
tokens.ts         typography, spacing, radii, shadows, z-index, durations
   ▼
ThemeProvider     useTheme() + useThemedStyles()
   ▼
components         Typography, Button, IconButton, TextField, Spinner
                   (all icon-library agnostic)
```

## Open items (next phases)

- Brand/visual direction decision (replace placeholder blue in `palette.ts`).
- Clerk phone-OTP wiring (`<ClerkProvider>` on mobile; populate `users.clerk_user_id`).
- Feed, publish, likes/comments/follows endpoints + screens (seams are stubbed).
- Backend metadata-extraction Lambda + BullMQ workers.
- Next UI components: Surface/Card, Avatar, Skeleton, Badge, Chip, Switch, Toast, BottomSheet.
- Android support; chat (both deferred).
