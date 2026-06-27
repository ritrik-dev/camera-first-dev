/**
 * Wire-shape DTOs returned by the API and consumed by the mobile client.
 *
 * These are the *serialized* representations (dates as ISO strings, BigInt
 * counters as numbers) — distinct from the Prisma row types used server-side.
 */
import type {
  AccountPrivacy,
  AccountStatus,
  CaptureSource,
  FeedItemKind,
  MediaKind,
  MediaStatus,
  NotificationType,
  PostStatus,
} from './enums.js';

/** ISO-8601 timestamp string, e.g. "2026-06-24T17:04:00.000Z". */
export type ISODateString = string;

/** Geographic capture point recorded per media item. */
export interface CaptureCoordinates {
  latitude: number;
  longitude: number;
  /** Horizontal accuracy in metres, if the device reported it. */
  accuracyM?: number | null;
}

/** Public-facing user profile. */
export interface UserProfile {
  id: string;
  username: string;
  displayName: string | null;
  bio: string | null;
  avatarUrl: string | null;
  privacy: AccountPrivacy;
  status: AccountStatus;
  counts: {
    posts: number;
    followers: number;
    following: number;
  };
  /** Relationship of the requesting viewer to this profile. */
  viewer?: {
    isSelf: boolean;
    isFollowing: boolean;
    followRequestPending: boolean;
    isFollowedBy: boolean;
  };
  createdAt: ISODateString;
}

/** A single media item belonging to a post or a draft. */
export interface MediaItem {
  id: string;
  kind: MediaKind;
  status: MediaStatus;
  source: CaptureSource;
  /** CDN delivery URL; null until status === 'ready'. */
  url: string | null;
  thumbnailUrl: string | null;
  width: number | null;
  height: number | null;
  /** Video duration in milliseconds; null for images. */
  durationMs: number | null;
  /** Where and when the bytes were captured by the in-app camera. */
  capture: {
    coordinates: CaptureCoordinates | null;
    capturedAt: ISODateString | null;
  };
  /** Position within a clubbed (multi-media) post or draft. */
  position: number;
}

/** A published post. */
export interface Post {
  id: string;
  author: UserProfile;
  status: PostStatus;
  caption: string | null;
  /** Set once the caption has been changed after publish. */
  editedAt: ISODateString | null;
  media: MediaItem[];
  counts: {
    likes: number;
    comments: number;
  };
  viewer?: {
    hasLiked: boolean;
  };
  publishedAt: ISODateString;
}

/** A comment on a post. */
export interface Comment {
  id: string;
  postId: string;
  author: UserProfile;
  body: string;
  editedAt: ISODateString | null;
  createdAt: ISODateString;
}

/** An entry in the home feed — either a real post or an injected ad. */
export type FeedItem =
  | { kind: typeof FeedItemKind.Post; post: Post }
  | { kind: typeof FeedItemKind.Ad; ad: AdItem };

/** Story-style platform ad, always labeled "Ad" in the client. */
export interface AdItem {
  id: string;
  mediaUrl: string;
  thumbnailUrl: string | null;
  ctaLabel: string | null;
  ctaUrl: string | null;
  advertiserName: string;
}

/** Activity-feed notification. */
export interface NotificationItem {
  id: string;
  type: NotificationType;
  actor: UserProfile;
  /** Target post, if the notification relates to one. */
  postId: string | null;
  read: boolean;
  createdAt: ISODateString;
}
