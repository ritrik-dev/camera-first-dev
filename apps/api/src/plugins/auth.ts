/**
 * Auth plugin. Wraps Clerk's Fastify integration and exposes a `requireAuth`
 * decorator that resolves the Clerk session to our internal User row.
 *
 * Clerk owns all credentials (phone OTP only). We never store a password; the
 * mapping from Clerk user id → internal user id lives on `users.clerk_user_id`.
 */
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import fp from 'fastify-plugin';
import { getAuth } from '@clerk/fastify';
import { prisma } from '../lib/prisma.js';
import { Errors } from '../lib/errors.js';

declare module 'fastify' {
  interface FastifyRequest {
    /** Internal user id, populated by requireAuth. */
    userId?: string;
  }
  interface FastifyInstance {
    requireAuth: (req: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

async function authPlugin(app: FastifyInstance) {
  app.decorate('requireAuth', async (req: FastifyRequest, _reply: FastifyReply) => {
    const { userId: clerkUserId } = getAuth(req);
    if (!clerkUserId) {
      throw Errors.unauthorized();
    }
    const user = await prisma.user.findUnique({
      where: { clerkUserId },
      select: { id: true, status: true, deletedAt: true },
    });
    if (!user || user.deletedAt || user.status === 'soft_deleted') {
      throw Errors.unauthorized('Account is not active.');
    }
    req.userId = user.id;
  });
}

export default fp(authPlugin, { name: 'auth' });
