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

for (const theme of themes) {
  for (const story of stories) {
    test(`button ${story} (${theme})`, async ({ page }) => {
      await setMotion(page, 'reduced');
      await setTheme(page, theme);
      await page.goto('/pages/button.html');
      await settle(page);
      await expect(page.getByTestId(`story-${story}`)).toHaveScreenshot(
        `button-${story}-${theme}.png`,
      );
    });
  }
}
