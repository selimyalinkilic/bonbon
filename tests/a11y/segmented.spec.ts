/**
 * Accessibility checks for bb-segmented and bb-segment: the radiogroup and radio roles, names,
 * checked and disabled states, and the single tab stop. The axe-core scan lives in axe.spec.ts;
 * the arrow-key contract lives in e2e/segmented.spec.ts.
 */
import { test } from '@playwright/test';

import { expect, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-segmented accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/segmented.html');
  });

  test('the group is a radiogroup named by its aria-label', async ({ page }) => {
    const group = page.getByTestId('seg-default');
    await expect(group).toHaveAttribute('role', 'radiogroup');
    await expect(group).toHaveAccessibleName('Görünüm');
  });

  test('each segment is a radio and only the selected one is checked', async ({ page }) => {
    await expect(page.getByTestId('seg-week')).toHaveAttribute('role', 'radio');
    await expect(page.getByTestId('seg-week')).toHaveAttribute('aria-checked', 'true');
    await expect(page.getByTestId('seg-day')).toHaveAttribute('aria-checked', 'false');
    await expect(page.getByTestId('seg-week')).toHaveAccessibleName('Hafta');
  });

  test('a disabled segment is marked aria-disabled', async ({ page }) => {
    await expect(page.getByTestId('seg-transfer')).toHaveAttribute('aria-disabled', 'true');
    await expect(page.getByTestId('seg-card')).not.toHaveAttribute('aria-disabled', 'true');
  });

  test('a disabled group marks every segment aria-disabled', async ({ page }) => {
    await expect(page.getByTestId('seg-cargo')).toHaveAttribute('aria-disabled', 'true');
    await expect(page.getByTestId('seg-pickup')).toHaveAttribute('aria-disabled', 'true');
  });

  test('the selected segment is the only tab stop', async ({ page }) => {
    await expect(page.getByTestId('seg-week')).toHaveAttribute('tabindex', '0');
    await expect(page.getByTestId('seg-day')).toHaveAttribute('tabindex', '-1');
    await expect(page.getByTestId('seg-all')).toHaveAttribute('tabindex', '-1');
  });

  test('a form field exposes its required state on the group', async ({ page }) => {
    await expect(page.getByTestId('seg-form-field')).toHaveAttribute('aria-required', 'true');
    await expect(page.getByTestId('seg-form-field')).toHaveAccessibleName('Ödeme sıklığı');
  });
});
