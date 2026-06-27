-- CHECK constraints and partial indexes Prisma cannot express natively.
-- Apply AFTER `prisma migrate` / `prisma db push` has created the tables.
-- All statements are idempotent so the file can be re-run safely.

-- ── Authenticity: media must originate from the in-app camera ───────────────
-- Defense in depth alongside the CaptureSource enum (which currently has a
-- single member). Keeps the invariant explicit even if the enum later grows.
ALTER TABLE media
  DROP CONSTRAINT IF EXISTS media_source_camera_only;
ALTER TABLE media
  ADD CONSTRAINT media_source_camera_only
  CHECK (source = 'in_app_camera');

-- ── Video must carry a positive duration; images must not ───────────────────
ALTER TABLE media
  DROP CONSTRAINT IF EXISTS media_video_duration;
ALTER TABLE media
  ADD CONSTRAINT media_video_duration
  CHECK (
    (kind = 'video' AND (duration_ms IS NULL OR duration_ms > 0))
    OR (kind = 'image' AND duration_ms IS NULL)
  );

-- ── Non-negative dimensions / sizes ─────────────────────────────────────────
ALTER TABLE media
  DROP CONSTRAINT IF EXISTS media_nonneg_dims;
ALTER TABLE media
  ADD CONSTRAINT media_nonneg_dims
  CHECK (
    (width  IS NULL OR width  >= 0) AND
    (height IS NULL OR height >= 0) AND
    (byte_size IS NULL OR byte_size >= 0)
  );

-- ── Ordered attachments: position must be non-negative ──────────────────────
ALTER TABLE post_media
  DROP CONSTRAINT IF EXISTS post_media_position_nonneg;
ALTER TABLE post_media
  ADD CONSTRAINT post_media_position_nonneg CHECK (position >= 0);

ALTER TABLE draft_media
  DROP CONSTRAINT IF EXISTS draft_media_position_nonneg;
ALTER TABLE draft_media
  ADD CONSTRAINT draft_media_position_nonneg CHECK (position >= 0);

-- ── Capture coordinates must be a valid lat/lng pair or both null ───────────
ALTER TABLE post_media
  DROP CONSTRAINT IF EXISTS post_media_valid_coords;
ALTER TABLE post_media
  ADD CONSTRAINT post_media_valid_coords
  CHECK (
    (capture_lat IS NULL AND capture_lng IS NULL)
    OR (
      capture_lat BETWEEN -90 AND 90 AND
      capture_lng BETWEEN -180 AND 180
    )
  );

-- ── No self-follows / no self-blocks ────────────────────────────────────────
ALTER TABLE follows
  DROP CONSTRAINT IF EXISTS follows_no_self;
ALTER TABLE follows
  ADD CONSTRAINT follows_no_self CHECK (follower_id <> followee_id);

ALTER TABLE blocks
  DROP CONSTRAINT IF EXISTS blocks_no_self;
ALTER TABLE blocks
  ADD CONSTRAINT blocks_no_self CHECK (blocker_id <> blocked_id);

-- ── Counter columns may never go negative (durable fallback integrity) ──────
ALTER TABLE users
  DROP CONSTRAINT IF EXISTS users_counts_nonneg;
ALTER TABLE users
  ADD CONSTRAINT users_counts_nonneg
  CHECK (posts_count >= 0 AND followers_count >= 0 AND following_count >= 0);

ALTER TABLE posts
  DROP CONSTRAINT IF EXISTS posts_counts_nonneg;
ALTER TABLE posts
  ADD CONSTRAINT posts_counts_nonneg
  CHECK (like_count >= 0 AND comment_count >= 0);

-- ── A report must target exactly one of post or user ────────────────────────
ALTER TABLE reports
  DROP CONSTRAINT IF EXISTS reports_single_target;
ALTER TABLE reports
  ADD CONSTRAINT reports_single_target
  CHECK ((target_post_id IS NOT NULL) <> (target_user_id IS NOT NULL));

-- ── Partial indexes ─────────────────────────────────────────────────────────
-- Active users only (exclude soft-deleted) for username lookups.
CREATE UNIQUE INDEX IF NOT EXISTS users_username_active_uidx
  ON users (username)
  WHERE deleted_at IS NULL;

-- Home/profile feed scans only ever hit published posts.
CREATE INDEX IF NOT EXISTS posts_published_idx
  ON posts (published_at DESC)
  WHERE status = 'published';

-- Pending follow requests (the inbox for private accounts).
CREATE INDEX IF NOT EXISTS follows_pending_idx
  ON follows (followee_id, created_at DESC)
  WHERE status = 'pending';

-- Unread notifications per recipient.
CREATE INDEX IF NOT EXISTS notifications_unread_idx
  ON notifications (recipient_id, created_at DESC)
  WHERE read = false;

-- Drafts due for expiry sweep (BullMQ).
CREATE INDEX IF NOT EXISTS drafts_expiry_idx
  ON drafts (expires_at);

-- Active ads currently in flight.
CREATE INDEX IF NOT EXISTS ads_live_idx
  ON ads (starts_at DESC)
  WHERE active = true;

-- One phone hash can map to at most one *live* registration.
CREATE UNIQUE INDEX IF NOT EXISTS phone_reg_live_uidx
  ON phone_registrations (phone_hash)
  WHERE consumed_at IS NULL;
