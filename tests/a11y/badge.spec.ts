/**
 * Accessibility checks for bb-badge: the text is the status, the dot is hidden, and only a live
 * badge carries a status role. The axe scan lives in axe.spec.ts.
 */
import { test } from '@playwright/test';

import { badge, expect, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-badge accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/badge.html');
  });

  test('the status is spelled in text, so it reads without color', async ({ page }) => {
    await expect(page.getByTestId('v-warning')).toContainText('Uyarı');
    await expect(page.getByTestId('v-error')).toContainText('Hata: ödeme alınamadı');
  });

  test('a plain badge has no live region', async ({ page }) => {
    expect(await badge(page, 'v-info').isLive()).toBe(false);
    await expect(page.getByRole('status')).toHaveCount(1);
  });

  test('a live badge is the only status region and announces its text', async ({ page }) => {
    await expect(page.getByRole('status')).toContainText('Bekliyor');
    await page.getByTestId('update-live').click();
    await expect(page.getByRole('status')).toContainText('Gönderildi');
  });

  test('the decorative dot is hidden from assistive technology', async ({ page }) => {
    await expect(badge(page, 'dot').dot).toHaveAttribute('aria-hidden', 'true');
  });
});
