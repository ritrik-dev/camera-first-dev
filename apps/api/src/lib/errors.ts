/**
 * Typed application errors mapped to the shared ApiErr envelope.
 */
export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
    public readonly details?: Record<string, string[]>,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const Errors = {
  unauthorized: (msg = 'Authentication required.') => new AppError(401, 'UNAUTHORIZED', msg),
  forbidden: (msg = 'Not allowed.') => new AppError(403, 'FORBIDDEN', msg),
  notFound: (msg = 'Not found.') => new AppError(404, 'NOT_FOUND', msg),
  conflict: (msg = 'Conflict.') => new AppError(409, 'CONFLICT', msg),
  validation: (details: Record<string, string[]>, msg = 'Validation failed.') =>
    new AppError(422, 'VALIDATION', msg, details),
  payloadTooLarge: (msg = 'Payload too large.') => new AppError(413, 'PAYLOAD_TOO_LARGE', msg),
  // Authenticity guardrail: anything but the in-app camera is rejected here.
  notCameraOriginal: (msg = 'Media must originate from the in-app camera.') =>
    new AppError(422, 'NOT_CAMERA_ORIGINAL', msg),
};
