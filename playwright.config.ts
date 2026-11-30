import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests run the real app: the production build served by the
 * INK & SOUL server, with a throwaway in-memory database.
 * Set E2E_DEV=1 to run the same tests against the dev setup (npm run dev).
 */
const dev = !!process.env.E2E_DEV;
const baseURL = dev ? 'http://127.0.0.1:5173' : 'http://127.0.0.1:4173';

const serverEnv = {
  DATABASE_PATH: ':memory:',
  UPLOADS_DIR: 'test-results/uploads',
  AUTH_RATE_LIMIT: '100000',
  ENABLE_DEV_OUTBOX: '1',
  E2E: '1',
};

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  timeout: 45_000,
  expect: { timeout: 8_000 },
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] }, testIgnore: /mobile\.spec\.ts/ },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testMatch: /mobile\.spec\.ts/ },
    { name: 'tablet', use: { ...devices['iPad (gen 7)'], browserName: 'chromium' }, testMatch: /mobile\.spec\.ts/ },
  ],
  webServer: dev
    ? { command: 'node scripts/dev.mjs --strictPort', url: `${baseURL}/api/session`, env: { ...serverEnv, PORT: '8787' }, reuseExistingServer: false, timeout: 180_000 }
    : {
        command: 'npm run build && node server/index.ts',
        url: `${baseURL}/api/session`,
        env: { ...serverEnv, NODE_ENV: 'production', PORT: '4173' },
        reuseExistingServer: false,
        timeout: 180_000,
      },
});
