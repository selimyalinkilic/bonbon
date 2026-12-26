/** E2E tests for bb-pin-input on the playground fixture page `/pages/pin-input.html`. */
import { test } from '@playwright/test';

import { pinInput, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/pin-input.html');
});

test('fills its boxes and tells when it is done', async ({ page }) => {
  const { control, input, host } = pinInput(page, 'code');
  await host.evaluate((el) =>
    el.addEventListener('bb-complete', (event) => {
      el.dataset['done'] = (event as CustomEvent<{ value: string }>).detail.value;
    }),
  );
  await control.click({ position: { x: 20, y: 20 } });
  await expect(input).toBeFocused();
  await page.keyboard.type('12345');
  await expect(host).not.toHaveAttribute('data-done');
  await expect(control.locator('b')).toHaveText(['1', '2', '3', '4', '5']);
  // A click on an earlier box goes on at the end.
  await control.click({ position: { x: 20, y: 20 } });
  await page.keyboard.type('6');
  await expect(host).toHaveAttribute('data-done', '123456');
});

test('tells of the last character before it says that it is done', async ({ page }) => {
  const field = page.locator('bb-pin-input').first();
  await field.evaluate((el) => {
    const heard: string[] = [];
    Object.assign(window, { heard });
    for (const name of ['input', 'bb-complete']) el.addEventListener(name, () => heard.push(name));
  });
  await field.getByRole('textbox').click();
  await page.keyboard.type('123456');
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { heard: string[] }).heard.slice(-2)))
    .toEqual(['input', 'bb-complete']);
});

test('hides a secret, and twelve boxes fit', async ({ page }) => {
  await pinInput(page, 'secret').input.fill('1234');
  await expect(page.getByTestId('secret__control').locator('.dot')).toHaveCount(4);
  await expect(page.getByTestId('secret__control')).not.toContainText('1');
  await page.setViewportSize({ width: 360, height: 800 });
  const box = (await page.getByTestId('long__control').boundingBox())!;
  expect(box.x + box.width).toBeLessThanOrEqual(360);
});
