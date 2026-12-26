/** bb-slider under a finger. */
import { test } from '@playwright/test';

import { center, expectNoSidewaysScroll, swipe } from './helpers.js';
import { expect, setMotion, slider } from '../../packages/testing/src/main.js';

test.describe('bb-slider on a phone', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/slider.html');
  });

  test('fits the screen', async ({ page }) => {
    await expectNoSidewaysScroll(page);
  });

  test('a vertical swipe that starts on it scrolls the page', async ({ page }) => {
    await page.evaluate(() => (document.body.style.paddingBlockEnd = '100vh'));
    const from = await center(page.getByTestId('volume__track'));
    await swipe(page, from, { x: from.x, y: from.y - 150 });
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(50);
    await expect(page.getByTestId('volume')).not.toHaveAttribute('data-dragging');
    expect(await slider(page, 'volume').value()).toBe(40);
  });

  test('a finger drags the thumb and the page stays still', async ({ page }) => {
    const { value } = slider(page, 'volume');
    const from = await center(page.getByTestId('volume__thumb'));
    const top = await page.evaluate(() => scrollY);
    await swipe(
      page,
      from,
      { x: from.x + 90, y: from.y },
      {
        hold: async () => {
          await expect(page.getByTestId('volume')).toHaveAttribute('data-dragging');
        },
      },
    );
    expect(await value()).toBeGreaterThan(60);
    await expect(page.getByTestId('volume')).not.toHaveAttribute('data-dragging');
    expect(await page.evaluate(() => scrollY)).toBe(top);
  });
});
