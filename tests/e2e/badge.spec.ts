/**
 * E2E tests for bb-badge on the fixture page `/pages/badge.html`.
 *
 * - Locate only by `data-testid`, role or the `badge()` helper, never CSS or shadow internals.
 * - No fixed waits: assertions retry, and motion is settled with `setMotion`.
 */
import { test } from '@playwright/test';

import { badge, expect, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-badge', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/badge.html');
  });

  test('each variant is visible with its spelled-out text', async ({ page }) => {
    const error = badge(page, 'v-error');
    await expect(error.host).toHaveAttribute('variant', 'error');
    await expect(error.host).toBeVisible();
    expect(await error.text()).toBe('Hata: ödeme alınamadı');
    expect(await badge(page, 'v-success').variant()).toBe('success');
  });

  test('a dot is decorative and not announced', async ({ page }) => {
    const dot = badge(page, 'dot');
    await expect(dot.dot).toBeVisible();
    await expect(dot.dot).toHaveAttribute('aria-hidden', 'true');
  });

  test('pulse shows a dot even without the dot attribute', async ({ page }) => {
    await expect(badge(page, 'pulse').dot).toBeVisible();
  });

  test('a plain badge has no dot', async ({ page }) => {
    await expect(badge(page, 'v-info').dot).toHaveCount(0);
  });

  test('a live badge announces its new text with role="status"', async ({ page }) => {
    const live = badge(page, 'live');
    expect(await live.isLive()).toBe(true);
    await page.getByTestId('update-live').click();
    await expect(page.getByTestId('live')).toContainText('Gönderildi');
    expect(await live.isLive()).toBe(true);
  });

  test('sizes render at their own heights', async ({ page }) => {
    const small = await badge(page, 'size-sm').host.evaluate(
      (el) => el.getBoundingClientRect().height,
    );
    const medium = await badge(page, 'size-md').host.evaluate(
      (el) => el.getBoundingClientRect().height,
    );
    expect(small).toBeLessThan(medium);
  });
});
