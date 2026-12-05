import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
// Must match `base` in vite.config.ts (GitHub Pages subpath, ADR-0004).
const BASE_PATH = '/qr-code-generator/';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}${BASE_PATH}`,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      testIgnore: /latency\.spec\.ts/,
    },
    {
      // Latency budgets (spec §6) run alone, after the parallel suite, on a single worker, so
      // other workers do not compete for the CPU while 4× throttling is measured (review F6).
      name: 'latency',
      use: { ...devices['Desktop Chrome'] },
      testMatch: /latency\.spec\.ts/,
      dependencies: ['chromium'],
      workers: 1,
      // A budget overrun that passes on a retry would only show up as flaky and keep CI green
      // (review F18): a latency measurement gets exactly one attempt.
      retries: 0,
    },
  ],
  webServer: {
    command: `pnpm build && pnpm preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}${BASE_PATH}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
