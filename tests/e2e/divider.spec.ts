/** E2E tests for bb-divider on the playground fixture page `/pages/divider.html`. */
import { test } from '@playwright/test';

import { divider, expect } from '../../packages/testing/src/main.js';

test('bb-divider is a separator with a direction and a name', async ({ page }) => {
  await page.goto('/pages/divider.html');
  await expect(divider(page, 'plain').base).toHaveRole('separator');
  await expect(divider(page, 'or').base).toHaveAccessibleName('or');
  await expect(divider(page, 'upright').base).toHaveAttribute('aria-orientation', 'vertical');
  const flat = (await page.getByTestId('plain').boundingBox())!;
  const upright = (await page.getByTestId('upright').boundingBox())!;
  expect(flat.width).toBeGreaterThan(200);
  expect(upright.height).toBeGreaterThan(upright.width * 5);
});
