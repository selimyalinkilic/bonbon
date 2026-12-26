/** bb-combobox under a finger. */
import { test } from '@playwright/test';

import { expectNoSidewaysScroll, expectOnScreen } from './helpers.js';
import { combobox, expect, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-combobox on a phone', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/combobox.html');
  });

  test('a tap opens the list on the screen, a tap on an option picks it', async ({ page }) => {
    const city = combobox(page, 'city');
    await page.getByTestId('city__input').tap();
    await expect(city.host).toHaveBbState('open');
    await expectOnScreen(page, page.getByTestId('city__listbox'));
    await expectNoSidewaysScroll(page);
    await page.getByTestId('izmir').tap();
    await expect(city.input).toHaveValue('İzmir');
    await expect(city.host).toHaveBbState('closed');
  });

  test('a tap beside the field closes the list', async ({ page }) => {
    const city = combobox(page, 'city');
    await page.getByTestId('city__toggle').tap();
    await expect(city.host).toHaveBbState('open');
    const size = page.viewportSize()!;
    await page.touchscreen.tap(size.width - 8, size.height - 8);
    await expect(city.host).toHaveBbState('closed');
  });

  test('text iOS does not zoom, and buttons for a finger', async ({ page }) => {
    const size = await page
      .getByTestId('preset__input')
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(size).toBeGreaterThanOrEqual(16);
    const box = await page.getByTestId('city__toggle').boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(36);
  });
});
