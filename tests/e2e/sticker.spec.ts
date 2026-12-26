/** E2E tests for bb-sticker on the playground fixture page `/pages/sticker.html`. */
import { test } from '@playwright/test';

import { sticker, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/sticker.html');
});

test('stands still where nobody sees it', async ({ page }) => {
  await setMotion(page, 'soft');
  const { host } = sticker(page, 'turn');
  await expect(host).not.toHaveAttribute('data-paused');
  await host.evaluate((el) => (el.style.marginBlockStart = '3000px'));
  await expect(host).toHaveAttribute('data-paused');
});
