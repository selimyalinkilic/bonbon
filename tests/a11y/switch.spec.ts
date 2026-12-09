/**
 * Accessibility checks for bb-switch: role, name and checked/disabled state, plus keyboard
 * activation. The axe-core scan lives in axe.spec.ts.
 */
import { test } from '@playwright/test';

import { expect, setMotion, switchControl } from '../../packages/testing/src/main.js';

test.describe('bb-switch accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/switch.html');
  });

  test('switches expose the switch role with their label as name', async ({ page }) => {
    await expect(page.getByTestId('plain')).toHaveAttribute('role', 'switch');
    await expect(page.getByTestId('plain')).toHaveAccessibleName('Bildirimler');
    await expect(page.getByRole('switch', { name: 'Açık' }).first()).toBeVisible();
  });

  test('checked state is exposed through aria-checked', async ({ page }) => {
    await expect(page.getByTestId('plain')).toHaveAttribute('aria-checked', 'false');
    await expect(page.getByRole('switch', { name: 'Açık', checked: true }).first()).toBeVisible();
  });

  test('a disabled switch is marked aria-disabled and is not a tab stop', async ({ page }) => {
    const disabled = page.getByRole('switch', { name: 'Kapalı, devre dışı' });
    await expect(disabled).toHaveAttribute('aria-disabled', 'true');
    await expect(disabled).not.toHaveAttribute('tabindex', /.*/);
  });

  test('a focused switch changes state with Space', async ({ page }) => {
    const sw = switchControl(page, 'plain');
    await sw.toggleWithKeyboard();
    await expect(sw.host).toHaveAttribute('aria-checked', 'true');
  });
});
