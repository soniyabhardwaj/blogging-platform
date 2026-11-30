import { resolve } from 'node:path';

/**
 * Server configuration from environment variables, with safe local defaults.
 * Nothing here is a secret: sessions are random tokens stored hashed in the
 * database, so no signing key is needed.
 */
const env = process.env;
const root = resolve(import.meta.dirname, '..');

export const config = {
  isProduction: env.NODE_ENV === 'production',
  host: env.HOST ?? '127.0.0.1',
  port: Number(env.PORT ?? 8787),
  /** SQLite file. Use ":memory:" for throwaway test runs. */
  databasePath: env.DATABASE_PATH ?? resolve(root, '.data', 'ink-and-soul.db'),
  uploadsDir: resolve(root, env.UPLOADS_DIR ?? '.data/uploads'),
  /** Built frontend, served in production. */
  distDir: resolve(root, 'dist'),
  /** Seed sample writers and stories into an empty database. */
  seed: env.SEED !== 'false',
  /** Max auth attempts (login, signup, password reset) per IP per 15 minutes. */
  authRateLimit: Number(env.AUTH_RATE_LIMIT ?? 20),
  /**
   * Stores outgoing emails and exposes them at GET /api/dev/outbox. For local
   * development and automated tests only: never enable in production.
   */
  devOutbox: env.ENABLE_DEV_OUTBOX === '1' && (env.NODE_ENV !== 'production' || env.E2E === '1'),
  sessionDays: 30,
  maxJsonBytes: 2 * 1024 * 1024,
  maxUploadBytes: 8 * 1024 * 1024,
};
