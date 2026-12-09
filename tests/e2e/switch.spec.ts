/**
 * E2E tests for bb-switch on the playground fixture page `/pages/switch.html`.
 *
 * Locate only by `data-testid` and the `switchControl()` helper. No fixed waits: assertions retry.
 */
import { test } from '@playwright/test';

import { expect, setMotion, switchControl } from '../../packages/testing/src/main.js';

test.describe('bb-switch', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/switch.html');
  });

  test.describe('activation', () => {
    test('a click flips data-state from off to on and back', async ({ page }) => {
      const sw = switchControl(page, 'plain');
      await expect(sw.host).toHaveBbState('off');
      await sw.toggle();
      await expect(sw.host).toHaveBbState('on');
      await sw.toggle();
      await expect(sw.host).toHaveBbState('off');
    });

    test('a switch that starts on reports on', async ({ page }) => {
      await expect(switchControl(page, 'on').host).toHaveBbState('on');
    });

    test('clicking the label text toggles the switch', async ({ page }) => {
      const sw = switchControl(page, 'plain');
      await sw.label.click();
      await expect(sw.host).toHaveBbState('on');
    });

    test('a label for the switch toggles it when clicked', async ({ page }) => {
      await page.getByText('Kampanya e-postaları', { exact: true }).click();
      await expect(page.getByTestId('label-switch')).toHaveBbState('on');
    });
  });

  test.describe('keyboard', () => {
    test('Space toggles the focused switch', async ({ page }) => {
      const sw = switchControl(page, 'plain');
      await sw.toggleWithKeyboard();
      await expect(sw.host).toHaveBbState('on');
    });

    test('Enter toggles the focused switch', async ({ page }) => {
      const sw = switchControl(page, 'plain');
      await sw.host.focus();
      await page.keyboard.press('Enter');
      await expect(sw.host).toHaveBbState('on');
    });

    test('Tab reaches an enabled switch and skips a disabled one', async ({ page }) => {
      await switchControl(page, 'plain').host.focus();
      await page.keyboard.press('Tab');
      await expect(page.getByTestId('on')).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.getByTestId('off-disabled')).not.toBeFocused();
      await expect(page.getByTestId('on-disabled')).not.toBeFocused();
      await expect(page.getByTestId('required')).toBeFocused();
    });
  });

  test.describe('disabled', () => {
    test('a disabled switch does not change on click', async ({ page }) => {
      const sw = switchControl(page, 'off-disabled');
      expect(await sw.isDisabled()).toBe(true);
      // A disabled host fails Playwright's enabled check, so the click is dispatched directly.
      await page.getByTestId('off-disabled').dispatchEvent('click');
      await expect(sw.host).toHaveBbState('off');
    });
  });

  test.describe('form', () => {
    test('submit sends only the switches that are on', async ({ page }) => {
      await switchControl(page, 'notify').toggle();
      await switchControl(page, 'terms').toggle();
      await switchControl(page, 'dark').toggle();
      await page.getByTestId('form-submit').click();
      const result = page.getByTestId('form-result');
      await expect(result).toContainText('"notify":"yes"');
      await expect(result).toContainText('"terms":"on"');
      await expect(result).not.toContainText('"dark"');
    });

    test('a required switch that is off blocks the submit', async ({ page }) => {
      await page.getByTestId('form-submit').click();
      await expect(page.getByTestId('form-result')).toBeEmpty();
      await expect(switchControl(page, 'terms').host).toHaveAttribute('aria-checked', 'false');
    });

    test('reset restores the initial state', async ({ page }) => {
      await switchControl(page, 'dark').toggle();
      await expect(switchControl(page, 'dark').host).toHaveBbState('off');
      await page.getByTestId('form-reset').click();
      await expect(switchControl(page, 'dark').host).toHaveBbState('on');
    });
  });
});
