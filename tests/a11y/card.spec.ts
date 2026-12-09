/**
 * Accessibility checks for bb-card: article and link roles, the link name, and keyboard order.
 * The axe scan lives in axe.spec.ts.
 */
import { test } from '@playwright/test';

import { expect, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-card accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/card.html');
  });

  test('a block link is named by the heading text', async ({ page }) => {
    await expect(page.getByRole('link', { name: 'Detaylı okuma' })).toHaveAttribute(
      'href',
      '/pages/card.html#detay',
    );
  });

  test('the card body is one link, and the footer action stays a button', async ({ page }) => {
    await expect(page.getByRole('link', { name: 'Detaylı okuma' })).toHaveCount(1);
    await expect(page.getByRole('button', { name: 'Beğen' })).toBeVisible();
  });

  test('a slotted heading link is named by its own text', async ({ page }) => {
    await expect(page.getByRole('link', { name: 'Doğrudan bağlantı' })).toHaveAttribute(
      'href',
      '/pages/card.html#detay',
    );
  });

  test('the card heading is a native heading', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 3, name: 'Kargo takibi' })).toBeVisible();
  });

  test('Tab reaches the block link once and then moves on', async ({ page }) => {
    await page.getByTestId('before-link').focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Detaylı okuma' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('footer-action')).toBeFocused();
  });
});
