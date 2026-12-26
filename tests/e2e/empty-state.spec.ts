/** E2E tests for bb-empty-state on the playground fixture page `/pages/empty-state.html`. */
import { test } from '@playwright/test';

import { emptyState, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/empty-state.html');
});

test('centers its text and wraps the buttons', async ({ page }) => {
  const { host, base } = emptyState(page, 'it');
  await expect(host.getByText('No recipes yet')).toBeVisible();
  const box = (await base.boundingBox())!;
  const text = (await page.getByTestId('it__heading').boundingBox())!;
  expect(Math.abs(text.x + text.width / 2 - (box.x + box.width / 2))).toBeLessThan(2);
  expect(await base.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
});
