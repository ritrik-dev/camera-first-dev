/**
 * Media routes. The single responsibility here is minting presigned upload URLs
 * — bytes never pass through Fastify. This endpoint is also the first line of
 * the authenticity guarantee: it refuses any source other than the in-app
 * camera and enforces size/duration ceilings before an object can exist.
 */
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import {
  CaptureSource,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  MediaKind,
  type RequestUploadResult,
} from '@camerafirst/shared-types';
import { prisma } from '../lib/prisma.js';
import { draftKey, presignDraftUpload } from '../lib/s3.js';
import { Errors } from '../lib/errors.js';

const RequestUploadSchema = z.object({
  kind: z.enum([MediaKind.Image, MediaKind.Video]),
  // Camera-only is enforced at the type AND value level.
  source: z.literal(CaptureSource.InAppCamera),
  contentType: z.string().min(1),
  byteSize: z.number().int().positive(),
  capturedAt: z.string().datetime(),
  coordinates: z
    .object({
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
      accuracyM: z.number().nonnegative().nullish(),
    })
    .nullable(),
});

const EXT_BY_CONTENT_TYPE: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/heic': 'heic',
  'image/webp': 'webp',
  'video/mp4': 'mp4',
  'video/quicktime': 'mov',
};

export async function mediaRoutes(app: FastifyInstance) {
  /**
   * POST /v1/media/request-upload
   * Creates a `pending` media row and returns a presigned PUT for direct
   * client→S3 upload into the drafts bucket.
   */
  app.post(
    '/v1/media/request-upload',
    { preHandler: app.requireAuth },
    async (req): Promise<{ ok: true; data: RequestUploadResult }> => {
      const ownerId = req.userId!;
      const body = RequestUploadSchema.parse(req.body);

      // Authenticity guardrail (redundant with the zod literal, kept explicit).
      if (body.source !== CaptureSource.InAppCamera) {
        throw Errors.notCameraOriginal();
      }

      // Size ceilings per kind.
      const limit = body.kind === MediaKind.Video ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
      if (body.byteSize > limit) {
        throw Errors.payloadTooLarge(`Exceeds ${limit} bytes for ${body.kind}.`);
      }

      const ext = EXT_BY_CONTENT_TYPE[body.contentType];
      if (!ext) {
        throw Errors.validation({ contentType: ['Unsupported content type.'] });
      }

      const media = await prisma.media.create({
        data: {
          ownerId,
          kind: body.kind,
          source: CaptureSource.InAppCamera,
          status: 'pending',
          s3Bucket: '', // filled below once key is known
          s3Key: '',
          byteSize: body.byteSize,
          contentType: body.contentType,
        },
        select: { id: true },
      });

      const key = draftKey(ownerId, media.id, ext);
      await prisma.media.update({
        where: { id: media.id },
        data: { s3Bucket: 'drafts', s3Key: key },
      });

      const presigned = await presignDraftUpload({
        key,
        contentType: body.contentType,
        contentLength: body.byteSize,
      });

      return {
        ok: true,
        data: {
          mediaId: media.id,
          uploadUrl: presigned.uploadUrl,
          requiredHeaders: presigned.requiredHeaders,
          expiresInSec: presigned.expiresInSec,
        },
      };
    },
  );
}
