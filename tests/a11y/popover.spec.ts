/** Accessibility checks for bb-popover: the open popover under axe, in light and dark. */
import AxeBuilder from '@axe-core/playwright';
import { test } from '@playwright/test';

import { expect, setMotion, setTheme, waitForMotionIdle } from '../../packages/testing/src/main.js';

for (const theme of ['light', 'dark'] as const) {
  for (const id of ['view', 'rename']) {
    test(`bb-popover (${theme}): the open ${id} popover has no violations`, async ({ page }) => {
      await setMotion(page, 'reduced');
      await setTheme(page, theme);
      await page.goto('/pages/popover.html');
      await page.getByTestId(`${id}-trigger`).focus();
      await page.keyboard.press('Enter');
      await waitForMotionIdle(page.getByTestId(id));
      await expect(page.getByRole('dialog')).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' ')}`)).toEqual([]);
    });
  }
}
