/** E2E tests for bb-tag-input on the playground fixture page `/pages/tag-input.html`. */
import { type Page, test } from '@playwright/test';

import { tagInput, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/tag-input.html');
});

const value = (page: Page, id: string) =>
  page.getByTestId(id).evaluate((el) => (el as HTMLInputElement).value);

test('adds with Enter, comma and by leaving, and removes', async ({ page }) => {
  const field = tagInput(page, 'tags');
  await field.input.focus();
  await page.keyboard.type('milk');
  await page.keyboard.press('Enter');
  await page.keyboard.type('cocoa,tea,');
  await page.keyboard.type('water');
  await page.keyboard.press('Tab');
  expect(await value(page, 'tags')).toBe('tea,coffee,milk,cocoa,water');
  await field.host.getByRole('button', { name: 'Remove coffee' }).click();
  await expect(field.host.locator('bb-chip')).toHaveText(['tea', 'milk', 'cocoa', 'water']);
  await expect(field.host.getByRole('button', { name: 'Remove milk' })).toBeFocused();
  await expect(field.host.locator('.sr[role="status"]')).toHaveText('coffee removed');
});

test('stops at max', async ({ page }) => {
  await tagInput(page, 'few').input.fill('a,b,c,');
  await expect(page.getByTestId('few').locator('bb-chip')).toHaveText(['a', 'b']);
});
