/**
 * Playwright root config: e2e, visual and a11y suites run against the
 * playground app. Baselines live in tests/__screenshots__ and are produced in the official
 * Playwright container (see .github/workflows/visual-update.yml).
 *
 * BONBON_BROWSERS selects browsers (comma separated, default: chromium,firefox,webkit); pull
 * requests set it to `chromium`, the nightly run uses all three.
 */
import { existsSync } from 'node:fs';

import { defineConfig, devices } from '@playwright/test';

const requested = (process.env['BONBON_BROWSERS'] ?? 'chromium,firefox,webkit')
  .split(',')
  .map((b) => b.trim())
  .filter(Boolean);

const browsers = {
  chromium: devices['Desktop Chrome'],
  firefox: devices['Desktop Firefox'],
  webkit: devices['Desktop Safari'],
} as const;

const port = Number(process.env['BONBON_PLAYGROUND_PORT'] ?? 4173);

export default defineConfig({
  testDir: 'tests',
  snapshotPathTemplate: '{testDir}/__screenshots__/{arg}{ext}',
  fullyParallel: true,
  forbidOnly: Boolean(process.env['CI']),
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'on-first-retry',
  },
  expect: {
    toHaveScreenshot: { animations: 'disabled', maxDiffPixelRatio: 0.002 },
  },
  projects: [
    ...requested
      .filter((name): name is keyof typeof browsers => name in browsers)
      .map((name) => ({
        name,
        testMatch: ['e2e/**/*.spec.ts', 'a11y/**/*.spec.ts'],
        use: { ...browsers[name] },
      })),
    // Phones: touch, a coarse pointer and a narrow screen. The iPhone runs on WebKit.
    ...(
      [
        ['mobile-chrome', 'chromium', devices['Pixel 7']],
        ['mobile-safari', 'webkit', devices['iPhone 15']],
      ] as const
    )
      .filter(([, engine]) => requested.includes(engine))
      .map(([name, , use]) => ({ name, testMatch: ['mobile/**/*.spec.ts'], use })),
    {
      name: 'visual',
      testMatch: ['visual/**/*.spec.ts'],
      use: { ...browsers.chromium },
    },
  ],
  // The playground shell (WP-05) provides vite.config.ts; until then there is nothing to serve.
  webServer: existsSync('apps/playground/vite.config.ts')
    ? {
        command: `pnpm --filter @bonbon-ui/playground exec vite preview --port ${port} --strictPort`,
        url: `http://localhost:${port}`,
        reuseExistingServer: !process.env['CI'],
        timeout: 120_000,
      }
    : undefined,
});
