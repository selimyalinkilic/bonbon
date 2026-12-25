/** Accessibility checks for bb-menu: the open menu under axe, in light and dark. */
import AxeBuilder from '@axe-core/playwright';
import { test } from '@playwright/test';

import { expect, setMotion, setTheme, waitForMotionIdle } from '../../packages/testing/src/main.js';

for (const theme of ['light', 'dark'] as const) {
  for (const id of ['file', 'view']) {
    test(`bb-menu (${theme}): the open ${id} menu has no violations`, async ({ page }) => {
      await setMotion(page, 'reduced');
      await setTheme(page, theme);
      await page.goto('/pages/menu.html');
      await page.getByTestId(`${id}-trigger`).focus();
      await page.keyboard.press('ArrowDown');
      await waitForMotionIdle(page.getByTestId(id));
      await expect(page.getByRole('menu')).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' ')}`)).toEqual([]);
    });
  }
}
