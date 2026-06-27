/**
 * Transport contracts: the request/response envelopes and the request bodies
 * for key endpoints. Keeping these here lets the API validate against the same
 * shapes the mobile client builds.
 */
import type { CaptureCoordinates, FeedItem, ISODateString } from './models.js';
import type { CaptureSource, MediaKind } from './enums.js';

/** Standard success envelope. */
export interface ApiOk<T> {
  ok: true;
  data: T;
}

/** Standard error envelope. */
export interface ApiErr {
  ok: false;
  error: {
    code: string;
    message: string;
    /** Field-level validation details, if applicable. */
    details?: Record<string, string[]>;
  };
}

export type ApiResponse<T> = ApiOk<T> | ApiErr;

/** Opaque cursor for keyset pagination. */
export interface Page<T> {
  items: T[];
  nextCursor: string | null;
}

export type FeedPage = Page<FeedItem>;

// ─── Media upload (presigned, direct-to-S3) ──────────────────────────────────

/**
 * Client asks the API to mint a presigned PUT for a single in-app capture.
 * `source` is constrained to the camera at the type level — the server
 * rejects anything else regardless.
 */
export interface RequestUploadBody {
  kind: MediaKind;
  source: CaptureSource;
  contentType: string;
  /** Byte size the client intends to upload; server enforces a ceiling. */
  byteSize: number;
  capturedAt: ISODateString;
  coordinates: CaptureCoordinates | null;
}

export interface RequestUploadResult {
  /** Media row id; referenced when attaching to a draft/post. */
  mediaId: string;
  /** Presigned S3 PUT URL the client uploads bytes to directly. */
  uploadUrl: string;
  /** Headers the client must echo on the PUT for the signature to match. */
  requiredHeaders: Record<string, string>;
  /** Seconds until the presigned URL expires. */
  expiresInSec: number;
}

// ─── Drafts ──────────────────────────────────────────────────────────────────

/** Drafts are a strict media tray — no caption field by design. */
export interface CreateDraftBody {
  mediaIds: string[];
}

// ─── Publish ─────────────────────────────────────────────────────────────────

/** Publish a draft (DB-first, then S3 CopyObject). */
export interface PublishBody {
  draftId: string;
  caption?: string | null;
}

// ─── Profile / captions ──────────────────────────────────────────────────────

export interface UpdateCaptionBody {
  caption: string | null;
}

export interface UpdateProfileBody {
  displayName?: string | null;
  bio?: string | null;
  privacy?: 'public' | 'private';
}
