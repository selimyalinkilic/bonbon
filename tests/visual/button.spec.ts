/**
 * Visual regression for bb-button: every story section x light and dark theme, one screenshot
 * each (`button-<story>-<theme>.png`).
 *
 * Baselines come only from the official Playwright container (see the root playwright.config.ts).
 * Never run `--update-snapshots` locally; a missing baseline fails the run on purpose.
 */
import { test } from '@playwright/test';

import { settle } from './settle.js';
import { expect, setMotion, setTheme } from '../../packages/testing/src/main.js';

/** Story sections on `/pages/button.html`; each maps to one `data-testid="story-*"` block. */
const stories = ['default', 'variants', 'accents', 'states', 'sizes', 'form'] as const;
const themes = ['light', 'dark'] as const;

/**
 * Known Chromium flake: in rows that contain a pressed (translated) button, text after it is
 * sometimes rasterised 1px to the side although layout is identical (measured 20/20). Observed
 * diffs are 147-464 px (~0.3-0.8%) of a row screenshot. These stories get a 1% budget; everything
 * else keeps the strict global default. Remove once the rendering cause is fixed.
 */
const flakyRows: ReadonlySet<string> = new Set(['variants', 'states']);

for (const theme of themes) {
  for (const story of stories) {
    test(`button ${story} (${theme})`, async ({ page }) => {
      await setMotion(page, 'reduced');
      await setTheme(page, theme);
      await page.goto('/pages/button.html');
      await settle(page);
      await expect(page.getByTestId(`story-${story}`)).toHaveScreenshot(
        `button-${story}-${theme}.png`,
        flakyRows.has(story) ? { maxDiffPixelRatio: 0.01 } : {},
      );
    });
  }
}
