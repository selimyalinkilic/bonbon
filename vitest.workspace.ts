/**
 * Vitest project list (docs/PLAN.md section 12, unit layer: Vitest browser mode).
 *
 * Vitest 5 no longer reads a `defineWorkspace` file; projects are declared with `test.projects`
 * in the root vitest.config.ts, which imports this list (see docs/adr/0001-record-architecture.md).
 * A package opts in by shipping its own `vitest.config.ts` (browser mode with
 * `@vitest/browser-playwright`: chromium, firefox, webkit). Packages without one are skipped.
 */
export const projects: string[] = [
  'packages/*/vitest.config.ts',
  'apps/*/vitest.config.ts',
  'tools/*/vitest.config.ts',
];
