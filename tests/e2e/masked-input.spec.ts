/** E2E tests for bb-masked-input on the playground fixture page `/pages/masked-input.html`. */
import { type Page, test } from '@playwright/test';

import { maskedInput, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/masked-input.html');
});

const value = (page: Page, id: string) =>
  page.getByTestId(id).evaluate((el) => (el as HTMLInputElement).value);

test('writes the spaces itself and keeps the caret where the typing happens', async ({ page }) => {
  const { input, host, brand } = maskedInput(page, 'card');
  await input.focus();
  await page.keyboard.type('4242424242424242');
  await expect(input).toHaveValue('4242 4242 4242 4242');
  await expect(brand).toHaveText('Visa');
  await expect(host).toHaveBbState('valid');
  // In the middle: before the third group, across the space.
  await input.evaluate((el: HTMLInputElement) => el.setSelectionRange(10, 10));
  await page.keyboard.press('Backspace');
  await page.keyboard.type('9');
  await expect(input).toHaveValue('4242 4249 4242 4242');
  expect(await input.evaluate((el: HTMLInputElement) => el.selectionStart)).toBe(9);
  expect(await value(page, 'card')).toBe('4242424942424242');
});

test('says what is wrong when the field is left', async ({ page }) => {
  const { input, host, error } = maskedInput(page, 'card');
  await host.evaluate((el) =>
    el.addEventListener(
      'change',
      () => (el.dataset['changes'] = `${el.dataset['changes'] ?? ''}x`),
    ),
  );
  await input.fill('4242424242424241');
  await expect(host).toHaveBbState('valid');
  await input.blur();
  await expect(host).toHaveAttribute('data-changes', 'x');
  await expect(host).toHaveBbState('invalid');
  await expect(error).toContainText('not valid');
  await expect(input).toHaveAttribute('autocomplete', 'cc-number');
  await expect(input).toHaveAttribute('inputmode', 'numeric');
});

test('deletes a mask of its own to the end', async ({ page }) => {
  const { input } = maskedInput(page, 'own');
  await input.focus();
  await page.keyboard.type('1234567');
  await expect(input).toHaveValue('(123) 45-67');
  for (let i = 0; i < 7; i++) await page.keyboard.press('Backspace');
  await expect(input).toHaveValue('');
});
