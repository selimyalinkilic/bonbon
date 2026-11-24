/**
 * Self-tests of the helper library: every helper fails on a deliberately broken fixture and
 * passes on the fixed one.
 */
import { expect, test, type Page } from '@playwright/test';

import {
  checkLeak,
  cspViolations,
  focusAppearance,
  focusNotObscured,
  keyboardMap,
  reflow,
  targetSize,
  textSpacing,
  type Result,
} from '../lib/index.ts';

const fx = (path: string): string => `/fixtures/pages/${path}`;

type Run = (page: Page, dir: 'broken' | 'fixed') => Promise<Result>;

const helpers: [string, Run][] = [
  ['reflow', async (page, dir) => (await page.goto(fx(`reflow/${dir}.html`)), reflow(page))],
  [
    'textSpacing',
    async (page, dir) => (await page.goto(fx(`text-spacing/${dir}.html`)), textSpacing(page)),
  ],
  [
    'targetSize',
    async (page, dir) => (await page.goto(fx(`target-size/${dir}.html`)), targetSize(page)),
  ],
  [
    'focusAppearance',
    async (page, dir) => (
      await page.goto(fx(`focus-appearance/${dir}.html`)),
      focusAppearance(page, page.locator('#target'))
    ),
  ],
  [
    'focusNotObscured',
    async (page, dir) => (
      await page.goto(fx(`focus-not-obscured/${dir}.html`)),
      focusNotObscured(page)
    ),
  ],
  [
    'leakSnapshot',
    async (page, dir) => (
      await page.goto(fx('leak/index.html')),
      checkLeak(page, `${fx(`leak/${dir}.js`)}`)
    ),
  ],
  [
    'cspViolations',
    async (page, dir) => cspViolations(page, `/csp-client${fx(`csp/${dir}.html`)}`),
  ],
  [
    'keyboardMap',
    async (page, dir) => (
      await page.goto(fx(`keyboard/${dir}.html`)),
      keyboardMap(page, page.locator('#target'), {
        keys: [
          { key: 'Enter', expect: 'activates (click)' },
          { key: 'Space', expect: 'activates on keyup (click)' },
        ],
      })
    ),
  ],
];

for (const [name, run] of helpers) {
  test.describe(name, () => {
    test('FAILS on the broken fixture', async ({ page }) => {
      const result = await run(page, 'broken');
      expect(result.pass, `expected failures, got none`).toBe(false);
      expect(result.failures.length).toBeGreaterThan(0);
    });
    test('PASSES on the fixed fixture', async ({ page }) => {
      const result = await run(page, 'fixed');
      expect(result.failures).toEqual([]);
      expect(result.pass).toBe(true);
    });
  });
}
