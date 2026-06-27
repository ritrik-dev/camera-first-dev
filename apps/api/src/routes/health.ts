/**
 * Liveness + readiness probes. `/healthz` is a cheap liveness ping; `/readyz`
 * verifies the database and Redis are reachable.
 */
import type { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma.js';
import { redis } from '../lib/redis.js';

export async function healthRoutes(app: FastifyInstance) {
  app.get('/healthz', async () => ({ ok: true, data: { status: 'live' } }));

  app.get('/readyz', async (_req, reply) => {
    const checks: Record<string, 'ok' | 'fail'> = { db: 'fail', redis: 'fail' };
    try {
      await prisma.$queryRaw`SELECT 1`;
      checks.db = 'ok';
    } catch {
      /* leave as fail */
    }
    try {
      await redis.ping();
      checks.redis = 'ok';
    } catch {
      /* leave as fail */
    }
    const ready = Object.values(checks).every((c) => c === 'ok');
    reply.code(ready ? 200 : 503);
    return { ok: ready, data: { checks } };
  });
}
