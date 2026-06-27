/**
 * S3 helpers. The API never proxies media bytes — it only mints presigned PUT
 * URLs (client uploads directly to the drafts bucket) and performs server-side
 * CopyObject at publish time (drafts bucket → posts bucket).
 */
import { CopyObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { PRESIGNED_URL_TTL_SEC } from '@camerafirst/shared-types';
import { loadEnv } from '../config/env.js';

const env = loadEnv();

export const s3 = new S3Client({
  region: env.AWS_REGION,
  credentials: {
    accessKeyId: env.AWS_ACCESS_KEY_ID,
    secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
  },
});

export const buckets = {
  drafts: env.S3_BUCKET_DRAFTS,
  posts: env.S3_BUCKET_POSTS,
} as const;

/** Build the deterministic draft object key for a media id. */
export function draftKey(ownerId: string, mediaId: string, ext: string): string {
  return `drafts/${ownerId}/${mediaId}.${ext}`;
}

/** Build the published object key (CopyObject target). */
export function postKey(ownerId: string, mediaId: string, ext: string): string {
  return `posts/${ownerId}/${mediaId}.${ext}`;
}

/** Mint a presigned PUT URL for a direct client upload into the drafts bucket. */
export async function presignDraftUpload(args: {
  key: string;
  contentType: string;
  contentLength: number;
}): Promise<{ uploadUrl: string; requiredHeaders: Record<string, string>; expiresInSec: number }> {
  const command = new PutObjectCommand({
    Bucket: buckets.drafts,
    Key: args.key,
    ContentType: args.contentType,
    ContentLength: args.contentLength,
  });
  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: PRESIGNED_URL_TTL_SEC });
  return {
    uploadUrl,
    requiredHeaders: { 'Content-Type': args.contentType },
    expiresInSec: PRESIGNED_URL_TTL_SEC,
  };
}

/** Copy a ready draft object into the posts bucket (publish flow, step 2). */
export async function copyDraftToPost(args: {
  sourceKey: string;
  destKey: string;
}): Promise<void> {
  await s3.send(
    new CopyObjectCommand({
      Bucket: buckets.posts,
      CopySource: `${buckets.drafts}/${args.sourceKey}`,
      Key: args.destKey,
    }),
  );
}

/** Public CDN URL for a published object. */
export function cdnUrl(key: string): string {
  return `https://${env.CLOUDFRONT_DOMAIN}/${key}`;
}
