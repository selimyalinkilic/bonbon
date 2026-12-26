/** E2E tests for bb-field-group on the playground fixture page `/pages/field-group.html`. */
import { test } from '@playwright/test';

import { fieldGroup, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/field-group.html');
});

test('puts the fields side by side where there is room', async ({ page }) => {
  const { host, fields } = fieldGroup(page, 'it');
  const columns = () =>
    fields.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  await page.setViewportSize({ width: 1000, height: 800 });
  expect(await columns()).toBe(2);
  const [first, second] = await host
    .locator('bb-input')
    .evaluateAll((all) => all.map((el) => el.getBoundingClientRect()));
  expect(second!.left).toBeGreaterThan(first!.right);
  expect(first!.width).toBeCloseTo(second!.width, 0);
  await page.setViewportSize({ width: 340, height: 800 });
  expect(await columns()).toBe(1);
  await host.evaluate((el: HTMLElement & { error: string }) => (el.error = 'Not there'));
  await expect(page.getByTestId('it__error')).toHaveText('Not there');
  await expect(host.getByRole('group', { name: 'Delivery address' })).toHaveAccessibleDescription(
    'Where the parcel goes. Not there',
  );
});
