/**
 * Vitest project list.
 *
 * Vitest 5 no longer reads a `defineWorkspace` file; projects are declared with `test.projects`
 * in the root vitest.config.ts, which imports this list.
 * A package opts in by shipping its own `vitest.config.ts` (browser mode with
 * `@vitest/browser-playwright`: chromium, firefox, webkit). Packages without one are skipped.
 */
export const projects: string[] = [
  'packages/*/vitest.config.ts',
  'apps/*/vitest.config.ts',
  'tools/*/vitest.config.ts',
];
