/**
 * E2E tests for bb-button on the playground fixture page `/pages/button.html`.
 *
 * Template for the bonbon-add-test skill:
 * - Locate only by `data-testid`, role or the `button()` / `bb(page)` helpers. Never by CSS class
 *   or shadow internals; the helpers reach the shadow DOM through `${testid}__${part}`.
 * - No fixed waits. Assertions retry; motion is turned off with `setMotion(page, 'reduced')`.
 */
import { test } from '@playwright/test';

// The helpers live in the workspace package; the root config has no dependency on it, so the
// import is relative to its source (same pattern as packages/testing/test).
import { bb, button, expect, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-button', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/button.html');
  });

  test.describe('activation', () => {
    test('a plain button is reachable by its role and name', async ({ page }) => {
      await expect(page.getByRole('button', { name: 'Kaydet', exact: true }).first()).toBeVisible();
    });

    test('a toggle flips data-pressed on each click', async ({ page }) => {
      const toggle = button(page, 'pressed-off');
      await expect(page.getByTestId('pressed-off')).toHaveAttribute('data-pressed', 'off');
      await toggle.click();
      await expect(page.getByTestId('pressed-off')).toHaveAttribute('data-pressed', 'on');
      await toggle.click();
      await expect(page.getByTestId('pressed-off')).toHaveAttribute('data-pressed', 'off');
    });

    test('Enter on a focused button activates it', async ({ page }) => {
      await page.getByTestId('name-input').fill('Ayşe');
      await button(page, 'submit').base.focus();
      await page.keyboard.press('Enter');
      await expect(page.getByTestId('form-result')).toContainText('"intent":"save"');
    });

    test('Space on a focused button activates it', async ({ page }) => {
      await page.getByTestId('name-input').fill('Ayşe');
      await button(page, 'submit').base.focus();
      await page.keyboard.press('Space');
      await expect(page.getByTestId('form-result')).toContainText('"intent":"save"');
    });
  });

  test.describe('form submit and reset', () => {
    test('submit sends the field values and the button name/value', async ({ page }) => {
      await page.getByTestId('name-input').fill('Ayşe');
      await button(page, 'submit').click();
      const result = page.getByTestId('form-result');
      await expect(result).toContainText('"name":"Ayşe"');
      await expect(result).toContainText('"intent":"save"');
    });

    test('reset clears the fields', async ({ page }) => {
      await page.getByTestId('name-input').fill('Ayşe');
      await button(page, 'reset').click();
      await expect(page.getByTestId('name-input')).toHaveValue('');
    });
  });

  test.describe('loading and disabled', () => {
    test('loading sets data-state, aria-busy and shows the spinner', async ({ page }) => {
      const loading = button(page, 'loading');
      expect(await loading.isLoading()).toBe(true);
      await expect(loading.host).toHaveBbState('loading');
      await expect(loading.base).toHaveAttribute('aria-busy', 'true');
      await expect(loading.spinner).toBeVisible();
    });

    test('a loading button does not submit the form', async ({ page }) => {
      await page.getByTestId('name-input').fill('Ayşe');
      await button(page, 'submit-loading').click();
      await expect(page.getByTestId('form-result')).toBeEmpty();
    });

    test('a disabled button reports disabled', async ({ page }) => {
      const disabled = button(page, 'disabled');
      expect(await disabled.isDisabled()).toBe(true);
      await expect(disabled.base).toBeDisabled();
    });

    test('a disabled link has no href', async ({ page }) => {
      const link = page.getByRole('link', { name: 'Bağlantı devre dışı' });
      await expect(link).toBeVisible();
      await expect(link).not.toHaveAttribute('href', /.+/);
    });
  });

  test.describe('generic handle', () => {
    test('bb(page).by() finds the host through its test id', async ({ page }) => {
      await expect(bb(page).by('save').locator).toHaveBbState('idle');
    });
  });
});

test('a link button with `download` saves the file instead of opening it', async ({ page }) => {
  await page.goto('/pages/button.html');
  await page.evaluate(() => {
    const button = document.createElement('bb-button');
    Object.assign(button, { href: '/pages/button.html', download: 'page.html', id: 'save' });
    button.textContent = 'Save';
    document.body.prepend(button);
  });
  const [file] = await Promise.all([page.waitForEvent('download'), page.locator('#save').click()]);
  expect(file.suggestedFilename()).toBe('page.html');
});
