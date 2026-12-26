/** E2E tests for bb-kbd on the playground fixture page `/pages/kbd.html`. */
import { test } from '@playwright/test';

import { expect, kbd } from '../../packages/testing/src/main.js';

for (const [platform, shown] of [
  ['MacIntel', ['⌘Command', '⇧Shift', 'K']],
  ['Win32', ['CtrlControl', '⇧Shift', 'K']],
] as const) {
  test(`bb-kbd shows the keys of ${platform}, with names for symbols`, async ({ page }) => {
    await page.addInitScript((value) => {
      Object.defineProperty(navigator, 'platform', { get: () => value });
    }, platform);
    await page.goto('/pages/kbd.html');
    await expect(page.getByTestId('mod').locator('kbd')).toHaveText([...shown]);
    await expect(page.getByTestId('plus').locator('kbd')).toHaveText(['CtrlControl', '+']);
    await expect(kbd(page, 'up').base).toHaveText('↑Up arrow');
    await expect(page.getByTestId('one')).toHaveText('F5');
  });
}
