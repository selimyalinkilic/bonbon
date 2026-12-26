/**
 * Accessibility checks for bb-input: accessible names, the invalid wiring, the live error region,
 * and keyboard reach of the clear and reveal buttons. The axe-core scan lives in axe.spec.ts.
 */
import { test } from '@playwright/test';

import { expect, input, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-input accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/input.html');
  });

  test('the native input takes its name from the label', async ({ page }) => {
    await expect(page.getByTestId('plain__input')).toHaveAccessibleName('Full name');
    await expect(page.getByTestId('required__input')).toHaveAccessibleName('Required field');
  });

  test('the description is part of the input description', async ({ page }) => {
    await expect(page.getByTestId('described__input')).toHaveAttribute(
      'aria-describedby',
      /-description/,
    );
  });

  test('a required input is announced as required', async ({ page }) => {
    await expect(page.getByTestId('required__input')).toHaveAttribute('required', '');
  });

  test('an invalid input is marked aria-invalid and linked to its message', async ({ page }) => {
    const field = input(page, 'custom-error');
    await expect(field.input).toHaveAttribute('aria-invalid', 'true');
    await expect(field.input).toHaveAttribute('aria-errormessage', /-error$/);
    await expect(field.error).toContainText('This name is taken');
  });

  test('a valid input is marked aria-invalid false', async ({ page }) => {
    await expect(page.getByTestId('plain__input')).toHaveAttribute('aria-invalid', 'false');
  });

  test('a submit that fails validation marks the field invalid in the live region', async ({
    page,
  }) => {
    await page.getByTestId('validation-submit').click();
    await expect(page.getByTestId('required__input')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByTestId('required__error')).toHaveAttribute('aria-live', 'polite');
    await expect(page.getByTestId('required__error')).toContainText('Please fill in this field');
  });

  test('the clear button has an accessible name', async ({ page }) => {
    await expect(page.getByTestId('clearable__clear')).toHaveAccessibleName('Clear');
    await expect(page.getByTestId('events__clear')).toHaveAccessibleName('Clear');
  });

  test('the reveal button names its action and flips with the state', async ({ page }) => {
    const reveal = page.getByTestId('password__reveal');
    await expect(reveal).toHaveAccessibleName('Show password');
    await reveal.click();
    await expect(reveal).toHaveAccessibleName('Hide password');
  });

  test('the password reveal button is reachable with Tab from the input', async ({ page }) => {
    await page.getByTestId('password__input').focus();
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('password__reveal')).toBeFocused();
  });

  test('a disabled input is disabled and not an editable textbox', async ({ page }) => {
    await expect(page.getByTestId('disabled__input')).toBeDisabled();
  });
});
