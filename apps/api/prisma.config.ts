import { defineConfig, env } from 'prisma/config';

// Prisma 7 no longer auto-loads .env; pull the monorepo-root env file.
try {
  process.loadEnvFile(new URL('../../.env', import.meta.url).pathname);
} catch {
  // .env may not exist (CI/prod) — vars then come from the real environment.
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  datasource: {
    url: env('DATABASE_URL'),
    directUrl: env('DIRECT_URL'),
  },
});
