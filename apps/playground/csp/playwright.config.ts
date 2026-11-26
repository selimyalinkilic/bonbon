/**
 * CSP + Trusted Types pages (WP-52), Chromium and Firefox. Needs `pnpm build` first.
 *
 *   pnpm exec playwright test -c apps/playground/csp/playwright.config.ts
 *
 * BONBON_BROWSERS narrows the engines (comma separated, default `chromium,firefox`).
 */
import { defineConfig, devices } from '@playwright/test';

const port = Number(process.env['BONBON_CSP_PORT'] ?? 4185);
const engines = {
  chromium: devices['Desktop Chrome'],
  firefox: devices['Desktop Firefox'],
} as const;
const requested = (process.env['BONBON_BROWSERS'] ?? 'chromium,firefox')
  .split(',')
  .map((b) => b.trim())
  .filter((b): b is keyof typeof engines => b in engines);

export default defineConfig({
  testDir: '.',
  testMatch: ['*.spec.ts'],
  forbidOnly: Boolean(process.env['CI']),
  retries: 0,
  reporter: process.env['CI'] ? [['github'], ['list']] : 'list',
  outputDir: '../../../test-results/csp',
  use: { baseURL: `http://127.0.0.1:${port}`, trace: 'off' },
  projects: requested.map((name) => ({ name, use: { ...engines[name] } })),
  webServer: {
    command: 'node server.ts',
    cwd: import.meta.dirname,
    url: `http://127.0.0.1:${port}/csp/client.html`,
    env: { BONBON_CSP_PORT: String(port) },
    reuseExistingServer: !process.env['CI'],
  },
});
