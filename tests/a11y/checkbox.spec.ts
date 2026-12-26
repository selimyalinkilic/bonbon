/**
 * Accessibility checks for bb-checkbox: role, name, the mixed state and keyboard activation.
 * The axe-core scan lives in axe.spec.ts.
 */
import { test } from '@playwright/test';

import { checkbox, expect, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-checkbox accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/checkbox.html');
  });

  test('checkboxes expose the checkbox role with their label as name', async ({ page }) => {
    await expect(page.getByTestId('plain')).toHaveAttribute('role', 'checkbox');
    await expect(page.getByTestId('plain')).toHaveAccessibleName('Newsletter');
    await expect(
      page.getByRole('checkbox', { name: 'Approved', checked: true, exact: true }),
    ).toBeVisible();
  });

  test('the indeterminate state is announced as mixed', async ({ page }) => {
    await expect(page.getByTestId('all')).toHaveAttribute('aria-checked', 'mixed');
  });

  test('a disabled checkbox is marked aria-disabled and is not a tab stop', async ({ page }) => {
    const disabled = page.getByRole('checkbox', { name: 'Disabled', exact: true });
    await expect(disabled).toHaveAttribute('aria-disabled', 'true');
    await expect(disabled).not.toHaveAttribute('tabindex', /.*/);
  });

  test('a focused checkbox changes state with Space', async ({ page }) => {
    const box = checkbox(page, 'plain');
    await box.toggleWithKeyboard();
    await expect(box.host).toHaveAttribute('aria-checked', 'true');
  });
});
