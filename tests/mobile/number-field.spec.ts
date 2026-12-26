/** bb-number-field under a finger. */
import { test } from '@playwright/test';

import { center, expectNoSidewaysScroll, swipe } from './helpers.js';
import { expect, numberField, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-number-field on a phone', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/number-field.html');
  });

  test('fits the screen, with buttons for a finger and text iOS does not zoom', async ({
    page,
  }) => {
    await expectNoSidewaysScroll(page);
    for (const id of ['cups', 'weight', 'price']) {
      const box = await page.getByTestId(`${id}__increment`).boundingBox();
      expect(box?.width, id).toBeGreaterThanOrEqual(36);
      expect(box?.height, id).toBeGreaterThanOrEqual(36);
      const size = await page
        .getByTestId(`${id}__input`)
        .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(size, id).toBeGreaterThanOrEqual(16);
    }
  });

  test('a tap is one step and does not open the keyboard', async ({ page }) => {
    await page.getByTestId('cups__increment').tap();
    await expect(numberField(page, 'cups').input).toHaveValue('3');
    await expect(page.getByTestId('cups__input')).not.toBeFocused();
  });

  test('asks for the number pad only when there is no minus to type', async ({ page }) => {
    await expect(page.getByTestId('cups__input')).toHaveAttribute('inputmode', 'decimal');
    await expect(page.getByTestId('big__input')).toHaveAttribute('inputmode', 'text');
  });

  test('a swipe that starts on a button scrolls the page and does not step', async ({ page }) => {
    await page.evaluate(() => (document.body.style.paddingBlockEnd = '100vh'));
    const from = await center(page.getByTestId('price__increment'));
    await swipe(page, from, { x: from.x, y: from.y - 150 });
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(50);
    await expect(numberField(page, 'price').input).toHaveValue('1,250');
  });
});
