/**
 * E2E tests for bb-radio and bb-radio-group on the playground fixture page `/pages/radio.html`.
 *
 * Locate only by `data-testid` and the `radio()` / `radioGroup()` helpers. No fixed waits.
 */
import { test } from '@playwright/test';

import { expect, radio, radioGroup, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-radio-group', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/radio.html');
  });

  test.describe('selection', () => {
    test('a click selects one radio and clears the others', async ({ page }) => {
      const channel = radioGroup(page, 'channel');
      expect(await channel.value()).toBeNull();
      await radio(page, 'channel-mail').select();
      await expect(page.getByTestId('channel')).toHaveAttribute('data-value', 'mail');
      await expect(radio(page, 'channel-mail').host).toHaveBbState('checked');
      await radio(page, 'channel-push').select();
      await expect(radio(page, 'channel-mail').host).toHaveBbState('unchecked');
      await expect(radio(page, 'channel-push').host).toHaveBbState('checked');
    });

    test('clicking the label text selects the radio', async ({ page }) => {
      await page.getByText('E-posta', { exact: true }).first().click();
      await expect(page.getByTestId('channel')).toHaveAttribute('data-value', 'mail');
    });

    test('a disabled radio cannot be selected', async ({ page }) => {
      await page.getByTestId('partly-transfer').dispatchEvent('click');
      expect(await radioGroup(page, 'partly-disabled').value()).toBeNull();
    });

    test('a disabled group keeps its value on click', async ({ page }) => {
      await page.getByTestId('group-cargo').dispatchEvent('click');
      expect(await radioGroup(page, 'group-disabled').value()).toBe('card');
    });
  });

  test.describe('keyboard', () => {
    test('arrow keys move focus and select the next radio', async ({ page }) => {
      const channel = radioGroup(page, 'channel');
      await radio(page, 'channel-sms').host.focus();
      await channel.press('ArrowDown');
      await expect(page.getByTestId('channel')).toHaveAttribute('data-value', 'mail');
      await expect(radio(page, 'channel-mail').host).toBeFocused();
      await channel.press('ArrowUp');
      await expect(page.getByTestId('channel')).toHaveAttribute('data-value', 'sms');
    });

    test('Home and End jump to the first and last radio', async ({ page }) => {
      const channel = radioGroup(page, 'channel');
      await radio(page, 'channel-sms').host.focus();
      await channel.press('End');
      await expect(page.getByTestId('channel')).toHaveAttribute('data-value', 'push');
      await channel.press('Home');
      await expect(page.getByTestId('channel')).toHaveAttribute('data-value', 'sms');
    });

    test('the group has one tab stop, on the selected radio', async ({ page }) => {
      await expect(radio(page, 'channel-sms').host).toHaveAttribute('tabindex', '0');
      await expect(radio(page, 'channel-mail').host).toHaveAttribute('tabindex', '-1');
    });
  });

  test.describe('form', () => {
    test('submit sends the selected value under the group name', async ({ page }) => {
      await radio(page, 'form-channel-push').select();
      await page.getByTestId('form-submit').click();
      await expect(page.getByTestId('form-result')).toContainText('"channel":"push"');
    });

    test('reset restores the initial value', async ({ page }) => {
      await radio(page, 'form-channel-mail').select();
      await page.getByTestId('form-reset').click();
      await expect(page.getByTestId('form-channel')).toHaveAttribute('data-value', 'sms');
    });
  });
});
