/** E2E tests for bb-calendar on the playground fixture page `/pages/calendar.html`. */
import { test } from '@playwright/test';

import { calendar, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/calendar.html');
});

test('turns pages, and picks months and years', async ({ page }) => {
  const { host, title, next, previous, grid } = calendar(page, 'day');
  await expect(title).toHaveText('December 2026');
  await next.click();
  await expect(title).toHaveText('January 2027');
  await expect(next).toBeFocused();
  await title.click();
  await expect(title).toHaveText('2027');
  await title.click();
  await grid.getByRole('button', { name: '2026' }).click();
  await grid.getByRole('button', { name: 'February 2026' }).click();
  await expect(title).toHaveText('February 2026');
  await expect(previous).toHaveAttribute('aria-disabled', 'true');
  await grid.getByRole('button', { name: 'Friday, February 20, 2026' }).click();
  await expect(host).toHaveJSProperty('value', '2026-02-20');
});

test('shows the way to the second day of a range', async ({ page }) => {
  const { host } = calendar(page, 'range');
  await host.locator('[data-day="2026-12-14"]').click();
  await host.locator('[data-day="2026-12-23"]').hover();
  await expect(host.locator('[aria-selected="true"]')).toHaveCount(10);
  await page.keyboard.press('Escape');
  await expect(host.locator('[aria-selected="true"]')).toHaveCount(10);
  await expect(host).toHaveBbState('idle');
  await expect(host).toHaveJSProperty('value', '2026-12-09/2026-12-18');
});

test('fits a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  const box = (await page.getByTestId('day__base').boundingBox())!;
  expect(box.x + box.width).toBeLessThanOrEqual(320);
});
