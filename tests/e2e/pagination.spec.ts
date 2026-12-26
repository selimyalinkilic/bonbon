/** E2E tests for bb-pagination on the playground fixture page `/pages/pagination.html`. */
import { test } from '@playwright/test';

import { pagination, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/pagination.html');
});

test('goes through the pages and keeps the focus at the end', async ({ page }) => {
  const pages = pagination(page, 'pages');
  const current = pages.host.locator('[aria-current="page"]');
  await expect(current).toHaveAccessibleName('Page 5');
  const width = (await pages.list.boundingBox())!.width;
  await pages.next.click();
  await expect(current).toHaveAccessibleName('Page 6');
  const buttons = pages.host.getByRole('button');
  await expect(buttons).toHaveCount(7);
  expect(Math.abs((await pages.list.boundingBox())!.width - width)).toBeLessThan(12);
  await pages.host.getByRole('button', { name: 'Page 20' }).click();
  await pages.next.focus();
  await page.keyboard.press('Enter');
  await expect(pages.next).toHaveAttribute('aria-disabled', 'true');
  await expect(pages.next).toBeFocused();
  await expect(pages.host).toHaveAttribute('page', '20');
});

test('makes real links with an address', async ({ page }) => {
  const links = pagination(page, 'links').host.getByRole('link');
  await expect(links.nth(1)).toHaveAttribute('href', '#page-1');
  await links.nth(3).click();
  await expect(page).toHaveURL(/#page-3$/);
  await expect(page.getByTestId('small__list')).toContainText('3 / 20');
});
