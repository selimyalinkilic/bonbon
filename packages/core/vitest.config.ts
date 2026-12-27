import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

/**
 * Core test projects. Files live next to the code in `__tests__/` folders.
 * Naming decides the project: `*.ssr.test.ts` runs in Node, `*.reduced.test.ts` runs in a browser
 * context that emulates prefers-reduced-motion, everything else runs in a normal browser context.
 * Only Chromium runs here; Firefox and WebKit are covered by the Playwright suites.
 */
const browser = (reducedMotion: 'reduce' | 'no-preference') => ({
  enabled: true,
  headless: true,
  provider: playwright({ contextOptions: { reducedMotion } }),
  instances: [{ browser: 'chromium' as const }],
});

/** Browser pages start without `<html lang>`, like a bare document (see the file). */
const setupFiles = ['./vitest.setup.ts'];

const all = 'src/**/__tests__/**/*.test.ts';
const ssr = 'src/**/__tests__/**/{ssr,*.ssr}.test.ts';
const reduced = 'src/**/__tests__/**/{reduced,*.reduced}.test.ts';

export default defineConfig({
  test: {
    projects: [
      {
        extends: false,
        test: {
          name: 'core-browser',
          include: [all],
          exclude: [ssr, reduced],
          browser: browser('no-preference'),
          setupFiles,
        },
      },
      {
        extends: false,
        test: {
          name: 'core-reduced',
          include: [reduced],
          browser: browser('reduce'),
          setupFiles,
        },
      },
      {
        extends: false,
        test: { name: 'core-ssr', include: [ssr], environment: 'node' },
      },
    ],
  },
});
