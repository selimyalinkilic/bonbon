/** E2E tests for bb-compare on the playground fixture page `/pages/compare.html`. */
import { test } from '@playwright/test';

import { compare, expect, setMotion } from '../../packages/testing/src/main.js';

test('the divider follows the pointer from edge to edge', async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/compare.html');
  await page.evaluate(() => (document.documentElement.dir = 'rtl'));
  const { host, input } = compare(page, 'it');
  await expect(input).toHaveAccessibleName('Room before and after');
  const box = (await page.getByTestId('it__base').boundingBox())!;
  const at = async () => {
    const divider = (await page.getByTestId('it__divider').boundingBox())!;
    return (divider.x + divider.width / 2 - box.x) / box.width;
  };
  expect(await at()).toBeCloseTo(0.5, 1);
  const handle = (await page.getByTestId('it__handle').boundingBox())!;
  expect(Math.abs(handle.x + handle.width / 2 - box.x - box.width / 2)).toBeLessThan(1.5);
  const y = box.y + 30;
  await page.mouse.move(box.x + box.width / 2, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 4, y, { steps: 5 });
  await expect.poll(at).toBeCloseTo(0.25, 1);
  await page.mouse.move(box.x + 2, y, { steps: 5 });
  await page.mouse.up();
  await expect
    .poll(() => host.evaluate((el) => (el as unknown as { value: number }).value))
    .toBe(0);
});
