/** E2E tests for bb-color-picker on the playground fixture page `/pages/color-picker.html`. */
import { test } from '@playwright/test';

import { colorPicker, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/color-picker.html');
});

test('chooses in the area, by hue and from the ready colors', async ({ page }) => {
  const color = colorPicker(page, 'color');
  await color.host.evaluate((el) => {
    for (const type of ['input', 'change'])
      el.addEventListener(
        type,
        () => (el.dataset[type] = String(Number(el.dataset[type] ?? 0) + 1)),
      );
  });
  await color.open.click();
  await expect(color.area).toBeFocused();
  const box = (await color.area.boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width + 50, box.y - 50, { steps: 3 });
  await expect(color.host).not.toHaveAttribute('data-change');
  await page.mouse.up();
  await expect(color.host).toHaveAttribute('data-change', '1');
  await expect(color.area).toHaveAttribute('aria-valuetext', 'saturation 100%, brightness 100%');
  await color.hue.fill('120');
  await expect(color.input).toHaveValue('#00ff00');
  await color.swatches.getByRole('button', { name: '#ffc8dd' }).click();
  await expect(color.input).toHaveValue('#ffc8dd');
  await page.locator('h1').click();
  await expect(color.popover).toBeHidden();
});
