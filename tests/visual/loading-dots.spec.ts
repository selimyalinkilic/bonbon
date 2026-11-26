/**
 * Visual regression for bb-loading-dots: sizes, label and dark container, light and dark theme.
 * Baselines are produced only in the official Playwright container (see tests/visual/button.spec.ts).
 */
import { test } from '@playwright/test';

import { settle } from './settle.js';
import { expect, setMotion, setTheme } from '../../packages/testing/src/main.js';

const stories = ['sizes', 'label'] as const;
const themes = ['light', 'dark'] as const;

for (const theme of themes) {
  for (const story of stories) {
    test(`loading-dots ${story} (${theme})`, async ({ page }) => {
      await setMotion(page, 'reduced');
      await setTheme(page, theme);
      await page.goto('/pages/loading-dots.html');
      await settle(page);
      await expect(page.getByTestId(`story-${story}`)).toHaveScreenshot(
        `loading-dots-${story}-${theme}.png`,
      );
    });
  }
}
