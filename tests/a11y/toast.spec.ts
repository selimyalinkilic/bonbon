/**
 * Accessibility checks for bb-toast and bb-toast-region: the labelled region, the role of error
 * and other toasts, and the close and action buttons. The axe-core scan lives in axe.spec.ts.
 */
import { test } from '@playwright/test';

import { expect, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-toast accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/toast.html');
  });

  test('the toast region is a named region landmark', async ({ page }) => {
    await page.getByTestId('api-info-btn').click();
    await expect(page.getByRole('region', { name: 'Bildirimler' })).toBeVisible();
  });

  test('an error toast has role alert and other variants have role status by default', async ({
    page,
  }) => {
    await page.getByTestId('api-error-btn').click();
    await page.getByTestId('api-info-btn').click();
    await expect(page.getByTestId('api-error__toast')).toHaveAttribute('role', 'alert');
    await expect(page.getByTestId('api-info__toast')).toHaveJSProperty('localName', 'output');
  });

  test('the close button of a toast has an accessible name', async ({ page }) => {
    await page.getByTestId('api-info-btn').click();
    await expect(page.getByTestId('api-info__close')).toHaveAccessibleName('Kapat');
  });

  test('the action button is named by its label', async ({ page }) => {
    await page.getByTestId('api-sticky-btn').click();
    await expect(page.getByRole('button', { name: 'Geri al' })).toBeVisible();
  });
});
