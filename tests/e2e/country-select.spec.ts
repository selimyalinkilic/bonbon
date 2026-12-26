/** E2E tests for bb-country-select on the playground fixture page `/pages/country-select.html`. */
import { type Page, test } from '@playwright/test';

import { countrySelect, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/country-select.html');
});

const value = (page: Page, id: string) =>
  page.getByTestId(id).evaluate((el) => (el as HTMLInputElement).value);

test('shows the flag of the chosen country and finds another', async ({ page }) => {
  const field = page.getByTestId('country').getByRole('combobox');
  await expect(field).toHaveValue('Germany');
  await expect(page.getByTestId('country').locator('[part="start"]')).toContainText('🇩🇪');
  await field.click();
  await expect(page.getByTestId('country').getByRole('option')).not.toHaveCount(1);
  await page.keyboard.type('turk');
  await page.keyboard.press('Enter');
  expect(await value(page, 'country')).toBe('TR');
  await expect(page.getByTestId('country').locator('[part="start"]')).toContainText('🇹🇷');
  await expect(countrySelect(page, 'country').host).toHaveBbState('valid');
});

test('sends events with the new value and reports a missing choice', async ({ page }) => {
  const few = page.getByTestId('few');
  await few.evaluate((el) => {
    el.addEventListener('change', () => {
      el.dataset['changed'] = `${el.dataset['changed'] ?? ''}${(el as HTMLInputElement).value} `;
    });
    (el as HTMLInputElement).reportValidity();
  });
  await expect(few).toHaveBbState('invalid');
  await few.getByRole('combobox').click();
  await few.getByRole('option', { name: 'Belgium' }).click();
  await expect(few).toHaveAttribute('data-changed', 'BE ');
  await expect(few).toHaveBbState('valid');
});
