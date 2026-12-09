/**
 * E2E tests for bb-checkbox on the playground fixture page `/pages/checkbox.html`.
 *
 * Locate only by `data-testid` and the `checkbox()` helper. No fixed waits: assertions retry.
 */
import { test } from '@playwright/test';

import { checkbox, expect, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-checkbox', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/checkbox.html');
  });

  test.describe('activation', () => {
    test('a click flips data-state from unchecked to checked and back', async ({ page }) => {
      const box = checkbox(page, 'plain');
      await expect(box.host).toHaveBbState('unchecked');
      await box.toggle();
      await expect(box.host).toHaveBbState('checked');
      await box.toggle();
      await expect(box.host).toHaveBbState('unchecked');
    });

    test('clicking the label text toggles the checkbox', async ({ page }) => {
      const box = checkbox(page, 'plain');
      await box.label.click();
      await expect(box.host).toHaveBbState('checked');
    });

    test('a label for the checkbox toggles it when clicked', async ({ page }) => {
      await page.getByText('Kampanya e-postaları', { exact: true }).click();
      await expect(page.getByTestId('label-checkbox')).toHaveBbState('checked');
    });

    test('clicking an indeterminate checkbox checks it', async ({ page }) => {
      const all = checkbox(page, 'all');
      await expect(all.host).toHaveBbState('indeterminate');
      await all.toggle();
      await expect(all.host).toHaveBbState('checked');
    });
  });

  test.describe('states and parts', () => {
    test('the indeterminate state is announced as mixed', async ({ page }) => {
      await expect(page.getByTestId('all')).toHaveAttribute('aria-checked', 'mixed');
    });

    test('the description slot is shown under the label', async ({ page }) => {
      await expect(page.getByTestId('with-description')).toContainText('Ayda bir e-posta');
    });
  });

  test.describe('keyboard', () => {
    test('Space toggles the focused checkbox', async ({ page }) => {
      const box = checkbox(page, 'plain');
      await box.toggleWithKeyboard();
      await expect(box.host).toHaveBbState('checked');
    });
  });

  test.describe('disabled', () => {
    test('a disabled checkbox does not change on click', async ({ page }) => {
      const box = checkbox(page, 'disabled');
      expect(await box.isDisabled()).toBe(true);
      // A disabled host fails Playwright's enabled check, so the click is dispatched directly.
      await page.getByTestId('disabled').dispatchEvent('click');
      await expect(box.host).toHaveBbState('unchecked');
    });
  });

  test.describe('form', () => {
    test('submit sends the value only while checked', async ({ page }) => {
      await checkbox(page, 'terms').toggle();
      await page.getByTestId('form-submit').click();
      const result = page.getByTestId('form-result');
      await expect(result).toContainText('"terms":"on"');
      await expect(result).not.toContainText('"news"');

      await checkbox(page, 'news').toggle();
      await page.getByTestId('form-submit').click();
      await expect(result).toContainText('"news":"evet"');
    });

    test('a required checkbox that is unchecked blocks the submit', async ({ page }) => {
      await checkbox(page, 'news').toggle();
      await page.getByTestId('form-submit').click();
      await expect(page.getByTestId('form-result')).toBeEmpty();
    });

    test('reset clears the checkbox', async ({ page }) => {
      await checkbox(page, 'news').toggle();
      await page.getByTestId('form-reset').click();
      await expect(checkbox(page, 'news').host).toHaveBbState('unchecked');
    });
  });
});
