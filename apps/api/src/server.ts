/**
 * Server entrypoint. Builds the app and binds the port, with graceful shutdown.
 */
import { buildApp } from './app.js';
import { loadEnv } from './config/env.js';
import { prisma } from './lib/prisma.js';
import { redis } from './lib/redis.js';

async function main() {
  const env = loadEnv();
  const app = await buildApp();

  const shutdown = async (signal: string) => {
    app.log.info({ signal }, 'shutting down');
    await app.close();
    await prisma.$disconnect();
    redis.disconnect();
    process.exit(0);
  };
  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));

  try {
    await app.listen({ port: env.PORT, host: env.HOST });
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

void main();
