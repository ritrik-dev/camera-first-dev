/**
 * Fastify application builder. Wires plugins, a uniform error handler that
 * emits the shared ApiErr envelope, and all routes. Kept separate from
 * server.ts so tests can build an app without binding a port.
 */
import Fastify, { type FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import sensible from '@fastify/sensible';
import rateLimit from '@fastify/rate-limit';
import { clerkPlugin } from '@clerk/fastify';
import { ZodError } from 'zod';
import { loadEnv } from './config/env.js';
import { AppError } from './lib/errors.js';
import authPlugin from './plugins/auth.js';
import { registerRoutes } from './routes/index.js';

export async function buildApp(): Promise<FastifyInstance> {
  const env = loadEnv();

  const app = Fastify({
    logger: {
      level: env.LOG_LEVEL,
      // Never log request bodies — they may carry capture coordinates.
      redact: ['req.headers.authorization'],
    },
    bodyLimit: 1 * 1024 * 1024, // 1 MB — media bytes never hit this server.
    trustProxy: true,
  });

  // Security & ergonomics
  await app.register(helmet);
  await app.register(cors, { origin: true, credentials: true });
  await app.register(sensible);
  await app.register(rateLimit, { max: 120, timeWindow: '1 minute' });

  // Auth (Clerk owns credentials)
  await app.register(clerkPlugin, {
    secretKey: env.CLERK_SECRET_KEY,
    publishableKey: env.CLERK_PUBLISHABLE_KEY,
  });
  await app.register(authPlugin);

  // Uniform error → ApiErr envelope
  app.setErrorHandler((error, req, reply) => {
    if (error instanceof ZodError) {
      const details: Record<string, string[]> = {};
      for (const issue of error.issues) {
        const key = issue.path.join('.') || '_';
        (details[key] ??= []).push(issue.message);
      }
      reply.code(422);
      return { ok: false, error: { code: 'VALIDATION', message: 'Validation failed.', details } };
    }
    if (error instanceof AppError) {
      reply.code(error.statusCode);
      return {
        ok: false,
        error: { code: error.code, message: error.message, details: error.details },
      };
    }
    req.log.error({ err: error }, 'unhandled error');
    reply.code((error as { statusCode?: number }).statusCode ?? 500);
    return {
      ok: false,
      error: { code: 'INTERNAL', message: 'Something went wrong.' },
    };
  });

  await registerRoutes(app);
  return app;
}
