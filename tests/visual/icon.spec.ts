import { expect, test } from '@playwright/test';
import { setMotion, setTheme } from '@bonbon-ui/testing';

// Fixture /pages/icon.html is not owned by T-06 (see report). Baselines come from the official
// Playwright container (visual-update workflow); none are committed from a local run.
for (const theme of ['light', 'dark'] as const) {
  test.describe(`bb-icon sheet (${theme})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/pages/icon.html');
      await setMotion(page, 'reduced');
      await setTheme(page, theme);
      await page.evaluate(() => document.fonts.ready);
    });

    test(`icon sheet renders in ${theme}`, async ({ page }) => {
      await expect(page.getByTestId('icon-sheet')).toHaveScreenshot(`icon-sheet-${theme}.png`);
    });
  });
}
