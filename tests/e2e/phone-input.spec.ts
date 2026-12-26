/** E2E tests for bb-phone-input on the playground fixture page `/pages/phone-input.html`. */
import { type Page, test } from '@playwright/test';

import { phoneInput, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/phone-input.html');
});

const value = (page: Page, id: string) =>
  page.getByTestId(id).evaluate((el) => (el as HTMLInputElement).value);

test('finds a country by typing and keeps the number', async ({ page }) => {
  const phone = phoneInput(page, 'phone');
  await phone.input.focus();
  await page.keyboard.type('05321234567');
  await expect(phone.input).toHaveValue('532 123 45 67');
  expect(await value(page, 'phone')).toBe('+905321234567');
  await phone.country.click();
  await expect(phone.search).toBeFocused();
  await expect(phone.listbox.getByRole('option', { selected: true })).toContainText('Türkiye');
  await page.keyboard.type('nether');
  await expect(phone.listbox.getByRole('option')).toHaveCount(1);
  await phone.listbox.getByRole('option', { name: 'Netherlands' }).click();
  await expect(phone.listbox).toBeHidden();
  await expect(phone.input).toBeFocused();
  await expect(phone.host).toHaveAttribute('country', 'NL');
  expect(await value(page, 'phone')).toBe('+31532123456');
});

test('opens and closes with its button, Escape and a click beside it', async ({ page }) => {
  const phone = phoneInput(page, 'phone');
  await phone.country.click();
  await expect(phone.listbox).toBeVisible();
  await phone.country.click();
  await expect(phone.listbox).toBeHidden();
  await phone.country.click();
  await expect(phone.search).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(phone.listbox).toBeHidden();
  await expect(phone.country).toBeFocused();
  await phone.country.click();
  await expect(phone.search).toBeFocused();
  await page.locator('h1').click();
  await expect(phone.listbox).toBeHidden();
});

test('takes a pasted international number', async ({ page }) => {
  const phone = phoneInput(page, 'phone');
  await phone.input.fill('+44 7911 123456');
  await expect(phone.host).toHaveAttribute('country', 'GB');
  await expect(phone.input).toHaveValue('7911 123456');
});

test('offers only the countries it is given', async ({ page }) => {
  await phoneInput(page, 'few').country.click();
  await expect(page.getByTestId('few__listbox').getByRole('option')).toHaveText([
    /Netherlands/,
    /Belgium/,
    /Luxembourg/,
  ]);
});
