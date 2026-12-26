/** E2E tests for bb-rating on the playground fixture page `/pages/rating.html`. */
import { test } from '@playwright/test';

import { rating, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/rating.html');
});

test('fills up to the star that is clicked', async ({ page }) => {
  const { host, stars } = rating(page, 'stars');
  await stars.locator('label').nth(3).click();
  await expect(stars.getByRole('radio', { name: '4 stars' })).toBeChecked();
  await expect(host.locator('[data-on]')).toHaveCount(4);
  await expect(rating(page, 'average').stars).toHaveAccessibleName('Average: 3.5 out of 5');
});
