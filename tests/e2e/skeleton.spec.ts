/** E2E tests for bb-skeleton on the playground fixture page `/pages/skeleton.html`. */
import { test } from '@playwright/test';

import { expect, setMotion } from '../../packages/testing/src/main.js';

const moving = (el: Element) =>
  el
    .getAnimations({ subtree: true })
    .concat(...[...el.shadowRoot!.querySelectorAll('.bone')].map((bone) => bone.getAnimations()))
    .filter((a) => a.playState === 'running').length;

test('bb-skeleton is hidden from assistive technology and draws its lines', async ({ page }) => {
  await page.goto('/pages/skeleton.html');
  await expect(page.getByTestId('lines')).toHaveAttribute('aria-hidden', 'true');
  const widths = await page
    .getByTestId('lines')
    .evaluate((el) =>
      [...el.shadowRoot!.querySelectorAll('.bone')].map((b) => b.getBoundingClientRect().width),
    );
  expect(widths).toHaveLength(3);
  expect(widths[2]).toBeLessThan(widths[0]! * 0.7);
  const circle = (await page.getByTestId('circle').boundingBox())!;
  expect(circle.width).toBe(circle.height);
});

test('bb-skeleton shimmers, but not off screen or under reduced motion', async ({ page }) => {
  await setMotion(page, 'soft');
  await page.goto('/pages/skeleton.html');
  const block = page.getByTestId('block');
  await expect.poll(() => block.evaluate(moving)).toBeGreaterThan(0);
  await block.evaluate((el) => (el.style.marginBlockStart = '300vh'));
  await expect.poll(() => block.evaluate(moving)).toBe(0);
  await setMotion(page, 'reduced');
  await page.reload();
  await expect.poll(() => page.getByTestId('lines').evaluate(moving)).toBe(0);
});
