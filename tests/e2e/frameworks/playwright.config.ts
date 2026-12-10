/**
 * Playwright config of the cross-framework e2e suite (T-31): one spec, run against the built
 * example of every framework, in each browser. Build the examples first (`pnpm build`), then run
 *
 *   pnpm exec playwright test -c tests/e2e/frameworks/playwright.config.ts
 *
 * BONBON_BROWSERS selects browsers (default: chromium,firefox,webkit), BONBON_EXAMPLES selects
 * examples (default: all). Each example is started from its build output on its own port.
 */
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineConfig, devices } from '@playwright/test';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const basePort = Number(process.env['BONBON_FRAMEWORK_PORT'] ?? 4401);

/** How to start each built example. Next.js takes the port as an argument, the rest as variables. */
const EXAMPLES = [
  { name: 'next', command: (p: number) => `pnpm exec next start -H 127.0.0.1 -p ${p}`, env: {} },
  {
    name: 'nuxt',
    command: () => 'node .output/server/index.mjs',
    env: (p: number) => ({ NITRO_HOST: '127.0.0.1', NITRO_PORT: String(p) }),
  },
  {
    name: 'sveltekit',
    command: () => 'node build/index.js',
    env: (p: number) => ({ HOST: '127.0.0.1', PORT: String(p) }),
  },
  {
    name: 'angular',
    command: () => 'node dist/server/server.mjs',
    env: (p: number) => ({ HOST: '127.0.0.1', PORT: String(p) }),
  },
  {
    name: 'solid',
    command: () => 'node --import tsx src/server.ts',
    env: (p: number) => ({ HOST: '127.0.0.1', PORT: String(p) }),
  },
] as const;

const browsers = {
  chromium: devices['Desktop Chrome'],
  firefox: devices['Desktop Firefox'],
  webkit: devices['Desktop Safari'],
} as const;

const wantedBrowsers = (process.env['BONBON_BROWSERS'] ?? 'chromium,firefox,webkit')
  .split(',')
  .map((b) => b.trim())
  .filter((b): b is keyof typeof browsers => b in browsers);
const wantedExamples = (process.env['BONBON_EXAMPLES'] ?? EXAMPLES.map((e) => e.name).join(','))
  .split(',')
  .map((e) => e.trim());
const examples = EXAMPLES.filter((e) => wantedExamples.includes(e.name));
const portOf = (name: string) => basePort + EXAMPLES.findIndex((e) => e.name === name);

export default defineConfig({
  testDir: '.',
  testMatch: '*.fw.ts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env['CI']),
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { trace: 'on-first-retry' },
  projects: examples.flatMap((example) =>
    wantedBrowsers.map((browser) => ({
      name: `${example.name}-${browser}`,
      use: { ...browsers[browser], baseURL: `http://127.0.0.1:${portOf(example.name)}` },
    })),
  ),
  webServer: examples.map((example) => {
    const port = portOf(example.name);
    return {
      command: example.command(port),
      cwd: join(root, 'examples', example.name),
      env: typeof example.env === 'function' ? example.env(port) : { ...example.env },
      url: `http://127.0.0.1:${port}`,
      reuseExistingServer: false,
      timeout: 120_000,
    };
  }),
});
