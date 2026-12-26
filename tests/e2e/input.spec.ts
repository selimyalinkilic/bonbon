/**
 * E2E tests for bb-input on the playground fixture page `/pages/input.html`.
 *
 * Locate only by `data-testid` and the `input()` helper. No fixed waits: assertions retry.
 * Shadow internals are reached through `${testid}__${part}` (shadow-piercing locators).
 */
import { test } from '@playwright/test';

import { expect, input, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-input', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/input.html');
  });

  test.describe('value and name', () => {
    test('typing sets the value of the native input', async ({ page }) => {
      const field = input(page, 'plain');
      await field.fill('Robin');
      await expect(field.input).toHaveValue('Robin');
      await expect(field.host).not.toHaveAttribute('data-empty', /.*/);
    });

    test('the label is the accessible name of the native input', async ({ page }) => {
      await expect(page.getByTestId('plain__input')).toHaveAccessibleName('Full name');
    });

    test('the description is linked to the input as its description', async ({ page }) => {
      await expect(page.getByTestId('described__description')).toContainText(
        'Use letters and digits',
      );
      await expect(page.getByTestId('described__input')).toHaveAttribute(
        'aria-describedby',
        /-description/,
      );
    });

    test('autocomplete is passed to the native input', async ({ page }) => {
      await expect(page.getByTestId('autocomplete__input')).toHaveAttribute(
        'autocomplete',
        'given-name',
      );
    });
  });

  test.describe('validation messages', () => {
    test('a required field left empty reports the message after submit', async ({ page }) => {
      await page.getByTestId('validation-submit').click();
      const field = input(page, 'required');
      await expect(field.host).toHaveBbState('invalid');
      await expect(field.error).toContainText('Please fill in this field');
      await expect(field.input).toHaveAttribute('aria-invalid', 'true');
    });

    test('an email type with a non-email value reports the type message', async ({ page }) => {
      await page.getByTestId('validation-submit').click();
      await expect(input(page, 'type-email').error).toContainText(
        'Enter a valid value for this field',
      );
    });

    test('a value that misses the pattern reports the pattern message', async ({ page }) => {
      await page.getByTestId('validation-submit').click();
      await expect(input(page, 'pattern').error).toContainText(
        'The value does not match the requested format',
      );
    });

    test('a value shorter than minlength reports the short message', async ({ page }) => {
      await page.getByTestId('validation-submit').click();
      await expect(input(page, 'short').error).toContainText('This value is too short');
    });

    test('a value longer than maxlength reports the long message', async ({ page }) => {
      await page.getByTestId('validation-submit').click();
      await expect(input(page, 'long').error).toContainText('This value is too long');
    });

    test('the error attribute shows its custom message at once', async ({ page }) => {
      const field = input(page, 'custom-error');
      await expect(field.host).toHaveBbState('invalid');
      await expect(field.error).toContainText('This name is taken');
    });

    test('the messages are English under lang="en"', async ({ page }) => {
      await page.getByTestId('validation-submit-en').click();
      await expect(input(page, 'en-required').error).toContainText('Please fill in this field');
      await expect(input(page, 'en-short').error).toContainText('This value is too short');
    });

    test('errors are announced in a polite live region', async ({ page }) => {
      await expect(page.getByTestId('custom-error__error')).toHaveAttribute('aria-live', 'polite');
      await expect(page.getByTestId('required__error')).toHaveAttribute('aria-live', 'polite');
    });

    test('the message clears once the user fixes and commits the value', async ({ page }) => {
      await page.getByTestId('validation-submit').click();
      const field = input(page, 'required');
      await expect(field.error).toContainText('Please fill in this field');
      await field.fill('Robin');
      await field.press('Tab');
      await expect(field.host).toHaveBbState('valid');
      await expect(field.error).toHaveText('');
    });
  });

  test.describe('password reveal', () => {
    test('the reveal button switches the field between hidden and visible text', async ({
      page,
    }) => {
      const field = input(page, 'password');
      await expect(field.input).toHaveAttribute('type', 'password');
      await expect(field.reveal).toHaveAttribute('aria-label', 'Show password');
      await field.toggleReveal();
      await expect(field.input).toHaveAttribute('type', 'text');
      await expect(field.reveal).toHaveAttribute('aria-label', 'Hide password');
      await field.toggleReveal();
      await expect(field.input).toHaveAttribute('type', 'password');
    });

    test('a password field without reveal shows no reveal button', async ({ page }) => {
      await expect(page.getByTestId('password-plain__reveal')).toHaveCount(0);
    });

    test('Space activates the focused reveal button', async ({ page }) => {
      const field = input(page, 'password');
      await field.reveal.focus();
      await page.keyboard.press('Space');
      await expect(field.input).toHaveAttribute('type', 'text');
    });
  });

  test.describe('clear button', () => {
    test('the clear button is visible only while the field has a value', async ({ page }) => {
      await expect(page.getByTestId('clearable__clear')).toBeVisible();
      await expect(page.getByTestId('clearable-empty__clear')).toHaveCount(0);
      await input(page, 'clearable-empty').fill('a');
      await expect(page.getByTestId('clearable-empty__clear')).toBeVisible();
    });

    test('clicking clear empties the field and dispatches input, change and bb-clear', async ({
      page,
    }) => {
      const field = input(page, 'events');
      await field.clearValue();
      await expect(field.input).toHaveValue('');
      await expect(page.getByTestId('event-log')).toHaveText('input change bb-clear');
      await expect(page.getByTestId('events__clear')).toHaveCount(0);
    });

    test('Tab from the input reaches the clear button', async ({ page }) => {
      await page.getByTestId('clearable__input').focus();
      await page.keyboard.press('Tab');
      await expect(page.getByTestId('clearable__clear')).toBeFocused();
    });

    test('Space activates the focused clear button', async ({ page }) => {
      await page.getByTestId('clearable__clear').focus();
      await page.keyboard.press('Space');
      await expect(input(page, 'clearable').input).toHaveValue('');
    });

    test('a readonly field shows no clear button', async ({ page }) => {
      await expect(page.getByTestId('readonly__clear')).toHaveCount(0);
      await expect(page.getByTestId('readonly__input')).toHaveAttribute('readonly', '');
    });
  });

  test.describe('disabled and readonly', () => {
    test('a disabled field is disabled and keeps its value', async ({ page }) => {
      const field = input(page, 'disabled');
      await expect(field.input).toBeDisabled();
      // A disabled host fails Playwright's enabled check, so the click is dispatched directly.
      await page.getByTestId('disabled').dispatchEvent('click');
      await expect(field.input).toHaveValue('Disabled');
    });

    test('a readonly field cannot be edited', async ({ page }) => {
      const field = input(page, 'readonly');
      await field.input.focus();
      await page.keyboard.press('x');
      await expect(field.input).toHaveValue('Read only');
    });
  });

  test.describe('form', () => {
    test('Enter in the field submits the form with its values', async ({ page }) => {
      await input(page, 'form-name').fill('Robin');
      await input(page, 'form-name').press('Enter');
      await expect(page.getByTestId('form-result')).toContainText('"name":"Robin"');
    });

    test('a required field that is empty blocks the submit', async ({ page }) => {
      await page.getByTestId('form-submit').click();
      await expect(page.getByTestId('form-result')).toBeEmpty();
      await expect(input(page, 'form-name').error).toContainText('Please fill in this field');
    });

    test('reset restores the default value of the field', async ({ page }) => {
      const note = input(page, 'form-note');
      await note.fill('Changed');
      await page.getByTestId('form-reset').click();
      await expect(note.input).toHaveValue('Default');
    });

    test('reset clears a typed value when the default is empty', async ({ page }) => {
      const name = input(page, 'form-name');
      await name.fill('Robin');
      await page.getByTestId('form-reset').click();
      await expect(name.input).toHaveValue('');
    });
  });

  test.describe('keyboard', () => {
    test('the focus ring is on the field box, not on the inner input', async ({ page }) => {
      await page.getByTestId('plain__input').focus();
      await expect(page.getByTestId('plain__field')).toHaveCSS('outline-style', 'solid');
      await expect(page.getByTestId('plain__input')).toHaveCSS('outline-style', 'none');
    });

    test('a focused field takes text from the keyboard', async ({ page }) => {
      await page.getByTestId('plain__input').focus();
      await page.keyboard.type('Ada');
      await expect(input(page, 'plain').input).toHaveValue('Ada');
    });
  });
});
