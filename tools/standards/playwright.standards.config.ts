/**
 * Playwright config of the standards gates (PLAN addendum 18.3).
 *
 * BONBON_BROWSERS selects the engines (comma separated, default `chromium`; the nightly run sets
 * all three). The mode projects (forced-colors, rtl, reflow, contrast-more) emulate in Chromium.
 * BONBON_STANDARDS_TAG limits the gate specs to one tag (`button` or `bb-button`).
 */
import { defineConfig, devices } from '@playwright/test';

const requested = (process.env['BONBON_BROWSERS'] ?? 'chromium')
  .split(',')
  .map((b) => b.trim())
  .filter(Boolean);

const engines = {
  chromium: devices['Desktop Chrome'],
  firefox: devices['Desktop Firefox'],
  webkit: devices['Desktop Safari'],
} as const;

const port = Number(process.env['BONBON_STANDARDS_PORT'] ?? 4180);
const has = (name: string): boolean => requested.includes(name);

export default defineConfig({
  testDir: '.',
  testMatch: ['selftest/**/*.spec.ts', 'gates/**/*.spec.ts'],
  fullyParallel: true,
  forbidOnly: Boolean(process.env['CI']),
  retries: 0,
  reporter: process.env['CI'] ? [['github'], ['list']] : 'list',
  outputDir: '../../test-results/standards',
  use: { baseURL: `http://127.0.0.1:${port}`, trace: 'off' },
  projects: [
    // Helper self-tests against broken and fixed fixtures (Chromium only).
    ...(has('chromium')
      ? [{ name: 'selftest', testMatch: ['selftest/**/*.spec.ts'], use: { ...engines.chromium } }]
      : []),
    // Gates per engine.
    ...requested
      .filter((name): name is keyof typeof engines => name in engines)
      .map((name) => ({
        name,
        testMatch: ['gates/**/*.spec.ts'],
        use: { ...engines[name] },
        metadata: { mode: 'default' },
      })),
    ...(has('chromium')
      ? [
          {
            name: 'forced-colors',
            testMatch: ['gates/**/*.spec.ts'],
            use: { ...engines.chromium, forcedColors: 'active' as const },
            metadata: { mode: 'forced-colors' },
          },
          {
            name: 'rtl',
            testMatch: ['gates/**/*.spec.ts'],
            use: { ...engines.chromium },
            metadata: { mode: 'rtl' },
          },
          {
            name: 'reflow',
            testMatch: ['gates/**/*.spec.ts'],
            use: { ...engines.chromium, viewport: { width: 320, height: 256 } },
            metadata: { mode: 'reflow' },
          },
          {
            name: 'contrast-more',
            testMatch: ['gates/**/*.spec.ts'],
            use: { ...engines.chromium, contrast: 'more' as const },
            metadata: { mode: 'contrast-more' },
          },
        ]
      : []),
  ],
  webServer: {
    command: 'node server.ts',
    cwd: import.meta.dirname,
    url: `http://127.0.0.1:${port}/gate.css`,
    reuseExistingServer: !process.env['CI'],
    timeout: 30_000,
    env: { BONBON_STANDARDS_PORT: String(port) },
  },
});
