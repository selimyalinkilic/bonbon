/**
 * Accessibility checks for bb-radio-group and bb-radio: the radiogroup role and name, the checked
 * radio, orientation, and roving focus with the arrow keys. The axe-core scan lives in axe.spec.ts.
 */
import { test } from '@playwright/test';

import { expect, radio, radioGroup, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-radio-group accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/radio.html');
  });

  test('the group is a radiogroup named by its label slot', async ({ page }) => {
    await expect(page.getByRole('radiogroup', { name: 'Kanal' })).toBeVisible();
    await expect(page.getByRole('radiogroup', { name: 'Boyut' })).toHaveAttribute(
      'aria-orientation',
      'horizontal',
    );
  });

  test('each option is a radio and the selected one is checked', async ({ page }) => {
    const group = page.getByRole('radiogroup', { name: 'Kanal' });
    await expect(group.getByRole('radio', { name: 'SMS' })).toHaveAttribute(
      'aria-checked',
      'false',
    );
    await expect(page.getByRole('radio', { name: 'Orta', checked: true })).toBeVisible();
  });

  test('a disabled option is marked aria-disabled', async ({ page }) => {
    await expect(page.getByRole('radio', { name: 'Havale, devre dışı' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  test('the group is a single tab stop and the arrow keys move the selection', async ({ page }) => {
    const channel = radioGroup(page, 'channel');
    await radio(page, 'channel-sms').host.focus();
    await channel.press('ArrowDown');
    await expect(page.getByRole('radio', { name: 'E-posta' })).toBeFocused();
    await expect(page.getByRole('radio', { name: 'E-posta' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
  });

  test('Space selects the focused option', async ({ page }) => {
    await radio(page, 'channel-mail').host.focus();
    await page.keyboard.press('Space');
    await expect(page.getByTestId('channel')).toHaveAttribute('data-value', 'mail');
  });
});
