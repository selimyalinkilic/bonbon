/**
 * Standards gate test suites (T-50). Runs the reusable gate suites against the standards server
 * (tools/standards/server.ts). `BONBON_BROWSERS` selects engines (default: chromium,firefox,webkit);
 * the forced-colors, rtl, reflow and contrast-more modes run in Chromium only.
 */
import { fileURLToPath } from 'node:url';

import { defineConfig, devices } from '@playwright/test';

const here = fileURLToPath(new URL('.', import.meta.url));
const port = 4181; // 4180 is used by the gate config in tools/standards
const requested = (process.env['BONBON_BROWSERS'] ?? 'chromium,firefox,webkit')
  .split(',')
  .map((name) => name.trim());
const engines = {
  chromium: devices['Desktop Chrome'],
  firefox: devices['Desktop Firefox'],
  webkit: devices['Desktop Safari'],
} as const;
const unit = ['cem/**/*.spec.ts', 'html/**/*.spec.ts'];
const browser = [
  'global/**/*.spec.ts',
  'csp/**/*.spec.ts',
  'leak/**/*.spec.ts',
  'components/**/*.spec.ts',
];
const components = ['components/**/*.spec.ts'];

export default defineConfig({
  testDir: here,
  fullyParallel: true,
  forbidOnly: Boolean(process.env['CI']),
  retries: 0,
  reporter: process.env['CI'] ? [['github'], ['list']] : 'list',
  outputDir: '../../test-results/standards-tests',
  use: { baseURL: `http://127.0.0.1:${port}`, trace: 'off' },
  projects: [
    { name: 'unit', testMatch: unit },
    ...requested
      .filter((name): name is keyof typeof engines => name in engines)
      .map((name) => ({
        name,
        testMatch: browser,
        use: { ...engines[name], reducedMotion: 'reduce' as const },
        metadata: { mode: 'default' },
      })),
    ...(requested.includes('chromium')
      ? [
          {
            name: 'forced-colors',
            testMatch: components,
            use: { ...engines.chromium, forcedColors: 'active' as const },
            metadata: { mode: 'forced-colors' },
          },
          {
            name: 'rtl',
            testMatch: components,
            use: { ...engines.chromium },
            metadata: { mode: 'rtl' },
          },
          {
            name: 'reflow',
            testMatch: components,
            use: { ...engines.chromium, viewport: { width: 320, height: 256 } },
            metadata: { mode: 'reflow' },
          },
          {
            name: 'contrast-more',
            testMatch: components,
            use: { ...engines.chromium, contrast: 'more' as const },
            metadata: { mode: 'contrast-more' },
          },
        ]
      : []),
  ],
  webServer: {
    command: 'node server.ts',
    cwd: '../../tools/standards',
    url: `http://127.0.0.1:${port}/gate.css`,
    reuseExistingServer: !process.env['CI'],
    timeout: 30_000,
    env: { BONBON_STANDARDS_PORT: String(port) },
  },
});
