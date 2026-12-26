/** E2E tests for bb-table on the playground fixture page `/pages/table.html`. */
import { test } from '@playwright/test';

import { table, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/table.html');
});

test('the header stays while the rows scroll', async ({ page }) => {
  const { base } = table(page, 'low');
  await expect(base).toHaveAttribute('tabindex', '0');
  await base.evaluate((el) => (el.scrollTop = 1000));
  const gap = await base.evaluate(
    (el) =>
      el.querySelector('thead th')!.getBoundingClientRect().top - el.getBoundingClientRect().top,
  );
  expect(gap).toBeLessThan(4);
  await expect(table(page, 'drinks').base).not.toHaveAttribute('tabindex');
});

test('sorts and selects', async ({ page }) => {
  const { host } = table(page, 'drinks');
  await host.getByRole('button', { name: 'Price' }).click();
  await expect(host.getByRole('row').nth(1)).toContainText('Lemonade');
  await expect(host.getByRole('status')).toHaveText('Price, ascending');
  await host.getByRole('checkbox', { name: 'Select row: Cocoa' }).check();
  await expect(host).toHaveJSProperty('selected', ['c']);
});
