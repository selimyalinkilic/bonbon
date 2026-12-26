/** E2E tests for bb-navbar on the playground fixture page `/pages/navbar.html`. */
import { test } from '@playwright/test';

import { expect, navbar, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/navbar.html');
});

test('shows the links while there is room', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 700 });
  const { toggle } = navbar(page, 'it');
  await expect(toggle).toBeHidden();
  await expect(page.getByRole('navigation', { name: 'Shop' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Coffee' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('link', { name: 'Cups' })).toBeVisible();
});

test('folds the links into a button and closes when a page is chosen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  const { toggle, base } = navbar(page, 'it');
  const cups = page.getByRole('link', { name: 'Cups' });
  await expect(cups).toBeHidden();
  await expect(page.getByRole('button', { name: 'Basket' })).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  expect(await base.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await cups.click();
  await expect(cups).toBeHidden();
});
