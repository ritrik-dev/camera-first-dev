import type { FastifyInstance } from 'fastify';
import { healthRoutes } from './health.js';
import { mediaRoutes } from './media.js';

/** Register all route groups. */
export async function registerRoutes(app: FastifyInstance) {
  await app.register(healthRoutes);
  await app.register(mediaRoutes);
}
