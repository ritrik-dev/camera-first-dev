/**
 * Redis connection (ioredis). Backs the fast-read counter layer (tier 3) and
 * is the transport for BullMQ. A single shared connection per process.
 */
import { Redis } from 'ioredis';
import { loadEnv } from '../config/env.js';

const globalForRedis = globalThis as unknown as { redis?: Redis };

export const redis =
  globalForRedis.redis ??
  new Redis(loadEnv().REDIS_URL, {
    maxRetriesPerRequest: null, // required by BullMQ
    lazyConnect: true,
  });

if (process.env.NODE_ENV !== 'production') {
  globalForRedis.redis = redis;
}

/**
 * Counter keys for the fast-read layer. Truth lives in join tables; the
 * Postgres *_count columns are the durable fallback; these keys are the hot
 * path read by feeds and profiles.
 */
export const counterKeys = {
  postLikes: (postId: string) => `post:${postId}:likes`,
  postComments: (postId: string) => `post:${postId}:comments`,
  userFollowers: (userId: string) => `user:${userId}:followers`,
  userFollowing: (userId: string) => `user:${userId}:following`,
  userPosts: (userId: string) => `user:${userId}:posts`,
} as const;
