/**
 * Canonical enums shared across the API, mobile client, and database layer.
 *
 * These are declared as `const` objects + union types (rather than TS `enum`)
 * so they tree-shake cleanly and serialize as plain strings over the wire and
 * into PostgreSQL. The Prisma schema mirrors these exact string values.
 */

/** Lifecycle of an uploaded media object. Backend extraction is canonical. */
export const MediaStatus = {
  /** Row created, S3 object not yet confirmed uploaded. */
  Pending: 'pending',
  /** Lambda is extracting metadata (dimensions, duration, codec). */
  Processing: 'processing',
  /** Metadata extracted and validated; safe to publish. */
  Ready: 'ready',
  /** Extraction failed or media rejected (e.g. corrupt, disallowed). */
  Failed: 'failed',
} as const;
export type MediaStatus = (typeof MediaStatus)[keyof typeof MediaStatus];

/** Kind of media. The platform is camera-first: both originate in-app. */
export const MediaKind = {
  Image: 'image',
  Video: 'video',
} as const;
export type MediaKind = (typeof MediaKind)[keyof typeof MediaKind];

/**
 * Where the media bytes originated. The platform's identity rests on this:
 * only `in_app_camera` is ever accepted on the posting pipeline. Gallery
 * imports are structurally impossible on the post side.
 */
export const CaptureSource = {
  InAppCamera: 'in_app_camera',
} as const;
export type CaptureSource = (typeof CaptureSource)[keyof typeof CaptureSource];

/** Visibility lifecycle of a published post. */
export const PostStatus = {
  Published: 'published',
  /** Removed by author (soft) — kept for referential integrity of counters. */
  Removed: 'removed',
} as const;
export type PostStatus = (typeof PostStatus)[keyof typeof PostStatus];

/** Account lifecycle. Soft-delete only; phone number is permanently spent. */
export const AccountStatus = {
  Active: 'active',
  SoftDeleted: 'soft_deleted',
  Suspended: 'suspended',
} as const;
export type AccountStatus = (typeof AccountStatus)[keyof typeof AccountStatus];

/** Account-level privacy. No per-post visibility toggle exists by design. */
export const AccountPrivacy = {
  Public: 'public',
  Private: 'private',
} as const;
export type AccountPrivacy = (typeof AccountPrivacy)[keyof typeof AccountPrivacy];

/** State of a follow edge. Private accounts gate via `pending`. */
export const FollowStatus = {
  Pending: 'pending',
  Accepted: 'accepted',
} as const;
export type FollowStatus = (typeof FollowStatus)[keyof typeof FollowStatus];

/** Notification categories surfaced in the activity feed. */
export const NotificationType = {
  Like: 'like',
  Comment: 'comment',
  Follow: 'follow',
  FollowRequest: 'follow_request',
  Mention: 'mention',
} as const;
export type NotificationType = (typeof NotificationType)[keyof typeof NotificationType];

/** Reasons a post or account can be reported. */
export const ReportReason = {
  Spam: 'spam',
  Harassment: 'harassment',
  NotCameraOriginal: 'not_camera_original',
  Nudity: 'nudity',
  Violence: 'violence',
  Other: 'other',
} as const;
export type ReportReason = (typeof ReportReason)[keyof typeof ReportReason];

/** Moderation lifecycle of a report. */
export const ReportStatus = {
  Open: 'open',
  Reviewing: 'reviewing',
  Actioned: 'actioned',
  Dismissed: 'dismissed',
} as const;
export type ReportStatus = (typeof ReportStatus)[keyof typeof ReportStatus];

/** Story-style platform ad slots are labeled and injected by the platform. */
export const FeedItemKind = {
  Post: 'post',
  Ad: 'ad',
} as const;
export type FeedItemKind = (typeof FeedItemKind)[keyof typeof FeedItemKind];
