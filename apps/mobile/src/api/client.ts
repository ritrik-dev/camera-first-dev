/**
 * Thin typed API client. Returns the shared ApiResponse envelope and throws a
 * normalized error on failure. Auth token is injected per-call by the caller
 * (Clerk session token from useAuth().getToken()).
 */
import type {
  ApiResponse,
  RequestUploadBody,
  RequestUploadResult,
} from '@camerafirst/shared-types';
import { config } from '../config';

export class ApiError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(
  path: string,
  opts: { method?: string; body?: unknown; token?: string | null } = {},
): Promise<T> {
  const res = await fetch(`${config.apiBaseUrl}${path}`, {
    method: opts.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });

  const json = (await res.json()) as ApiResponse<T>;
  if (!json.ok) {
    throw new ApiError(json.error.code, json.error.message, res.status);
  }
  return json.data;
}

export const api = {
  /** Mint a presigned upload URL for an in-app capture. */
  requestUpload: (body: RequestUploadBody, token: string | null) =>
    request<RequestUploadResult>('/v1/media/request-upload', {
      method: 'POST',
      body,
      token,
    }),
};

/**
 * Upload bytes directly to S3 using the presigned URL. The API server is never
 * in this path — bytes go straight from device to bucket.
 */
export async function uploadToS3(
  uploadUrl: string,
  requiredHeaders: Record<string, string>,
  fileUri: string,
): Promise<void> {
  const blob = await (await fetch(fileUri)).blob();
  const res = await fetch(uploadUrl, {
    method: 'PUT',
    headers: requiredHeaders,
    body: blob,
  });
  if (!res.ok) {
    throw new ApiError('UPLOAD_FAILED', `S3 upload failed (${res.status})`, res.status);
  }
}
