# Camera-First

A camera-only, anti-AI social platform. **All media must originate from the in-app camera** — no gallery uploads, no external imports. That single constraint is the product's identity, enforced structurally (not just by policy) at every layer.

Phase 0 scaffold: a Turborepo monorepo with a React Native (Expo bare) mobile app, a Fastify + Prisma API, and a shared design system.

---

## Monorepo layout

```
camera-first-dev/
├─ apps/
│  ├─ api/                 Fastify + Prisma + S3 presigning + Clerk auth
│  │  ├─ prisma/
│  │  │  ├─ schema.prisma  16-table locked schema
│  │  │  └─ sql/           CHECK constraints + partial indexes (raw SQL)
│  │  └─ src/
│  │     ├─ config/        env validation (zod, fail-fast)
│  │     ├─ lib/           prisma, redis, s3, errors
│  │     ├─ plugins/       Clerk-backed auth (requireAuth)
│  │     └─ routes/        health, media (presigned upload)
│  └─ mobile/              Expo bare RN: vision-camera, React Navigation, Zustand
│     └─ src/
│        ├─ screens/       Camera (capture), Feed, Profile, DraftTray
│        ├─ state/         draft tray store (Zustand)
│        ├─ navigation/    tab + stack navigators
│        └─ api/           typed client + direct-to-S3 upload
├─ packages/
│  ├─ shared-types/        enums, wire DTOs, transport contracts, constants
│  └─ ui/                  design system (palette→colors→tokens→Theme→components)
├─ turbo.json
├─ tsconfig.base.json
└─ package.json            npm workspaces + turbo
```

## Architecture invariants (locked decisions)

- **Authenticity is structural.** `media.source` is camera-only — enforced by a zod literal in the upload route _and_ a Postgres `CHECK` constraint. Client-reported values are never canonical; technical metadata is extracted backend-side (Lambda + `sharp`/`ffprobe`).
- **Media bytes never route through the API.** Fastify mints presigned S3 PUT URLs; the client uploads directly to the drafts bucket.
- **DB-first publish flow.** The post row is created before the S3 `CopyObject` (drafts → posts bucket), making post-side S3 orphans structurally impossible.
- **Three-tier counters.** Join tables are truth → Postgres `*_count` columns are the durable fallback → Redis `INCR/DECR` is the fast read layer.
- **Drafts are a strict media tray** with no caption field; captions are supplied only at publish and editable anytime (`edited_at`).
- **One phone = one account.** Clerk phone OTP only; the number is permanently spent after soft-delete (`phone_registrations`).
- **Account-level privacy only** — no per-post visibility toggle.

## Tech stack

| Layer | Choice |
|---|---|
| Mobile | Expo bare, `react-native-vision-camera`, React Navigation, Zustand, Skia, `react-native-background-upload` |
| Backend | Fastify, Prisma, TypeScript |
| Database | PostgreSQL (Neon or Railway) |
| Auth | Clerk (phone OTP only) |
| Storage | AWS S3 + CloudFront |
| Jobs | BullMQ |
| Cache | Redis |
| Push | Firebase FCM |
| Monorepo | Turborepo + npm workspaces |

## Getting started

```bash
# 1. Install (Node 22+, npm 10+)
npm install

# 2. Configure env
cp .env.example .env   # fill in DB, Clerk, AWS, Redis

# 3. Database
cd apps/api
npm run db:generate          # prisma generate
npm run db:push              # create tables
npm run db:constraints       # apply CHECK constraints + partial indexes

# 4. Run the API
npm run dev                  # from apps/api  → http://localhost:4000/healthz

# 5. Run the mobile app (requires a dev client build — bare workflow)
cd ../mobile
npm run prebuild
npm run ios                  # or: npm run android
```

> The mobile app is the **Expo bare workflow** because `react-native-vision-camera`, `react-native-background-upload`, and Skia need native modules the managed workflow blocks. EAS Build and OTA updates are retained.

## Status

Phase 0 scaffold is in place: schema, API skeleton, design system, and mobile structure. Feed, publish, likes/comments, follows, and Clerk wiring are stubbed at well-marked seams for the next phase.

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the full data model and flows.
