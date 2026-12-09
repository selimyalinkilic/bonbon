/**
 * E2E tests for bb-card on the fixture page `/pages/card.html`.
 *
 * - Locate only by `data-testid`, role or the `card()` helper, never CSS or shadow internals.
 * - No fixed waits: assertions retry, and motion is settled with `waitForMotionIdle`.
 */
import { test } from '@playwright/test';

import { card, expect, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-card', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/card.html');
  });

  test.describe('block link', () => {
    test('an interactive card is one tab stop, so Tab moves past it in one step', async ({
      page,
    }) => {
      await page.getByTestId('before-link').focus();
      await page.keyboard.press('Tab');
      await expect(page.getByRole('link', { name: 'Detaylı okuma' })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.getByTestId('footer-action')).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.getByTestId('after-link')).toBeFocused();
    });

    test('Enter on the focused link follows its href', async ({ page }) => {
      await page.getByRole('link', { name: 'Detaylı okuma' }).focus();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(/\/pages\/card\.html#detay$/);
    });

    test('a click on the card body follows the link', async ({ page }) => {
      await card(page, 'link').click();
      await expect(page).toHaveURL(/#detay$/);
    });

    test('a footer button stays clickable and does not follow the link', async ({ page }) => {
      await page.getByTestId('footer-action').click();
      await expect(page).not.toHaveURL(/#detay$/);
      await expect(page.getByTestId('footer-action')).toBeVisible();
    });
  });

  test.describe('slotted link', () => {
    test('a link slotted as the heading is the card tab stop', async ({ page }) => {
      await page.getByTestId('before-link').focus();
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await expect(page.getByTestId('slotted-anchor')).toBeFocused();
    });
  });

  test.describe('static cards', () => {
    test('a card with media shows the media slot', async ({ page }) => {
      const media = card(page, 'media');
      await expect(media.media).toBeVisible();
      await expect(page.getByTestId('media-art')).toBeVisible();
    });

    test('a plain card does not show a link', async ({ page }) => {
      expect(await card(page, 'plain').isInteractive()).toBe(false);
      await expect(page.getByTestId('plain').getByRole('link')).toHaveCount(0);
    });
  });
});
