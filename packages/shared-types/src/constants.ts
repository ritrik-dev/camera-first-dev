/** Cross-cutting constants enforced on both client and server. */

/** Draft retention before expiry (BullMQ sweep). */
export const DRAFT_EXPIRY_DAYS = 35;
/** S3 lifecycle cleanup runs one day after logical draft expiry. */
export const DRAFT_S3_CLEANUP_DAYS = 36;

/** Max media items clubbed into a single post or draft. */
export const MAX_MEDIA_PER_POST = 10;

/** Caption length ceiling (characters). */
export const MAX_CAPTION_LENGTH = 2200;
/** Comment length ceiling (characters). */
export const MAX_COMMENT_LENGTH = 1000;
/** Bio length ceiling (characters). */
export const MAX_BIO_LENGTH = 150;

/** Upload ceilings enforced when minting presigned URLs. */
export const MAX_IMAGE_BYTES = 25 * 1024 * 1024; // 25 MB
export const MAX_VIDEO_BYTES = 200 * 1024 * 1024; // 200 MB
/** Max in-app video length. */
export const MAX_VIDEO_DURATION_MS = 90 * 1000;

/** Username rules. */
export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 30;
export const USERNAME_PATTERN = /^[a-z0-9_.]+$/;

/** Presigned URL validity window. */
export const PRESIGNED_URL_TTL_SEC = 15 * 60;
