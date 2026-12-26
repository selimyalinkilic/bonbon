/** E2E tests for bb-divider on the playground fixture page `/pages/divider.html`. */
import { test } from '@playwright/test';

import { divider, expect } from '../../packages/testing/src/main.js';

test('bb-divider is a separator with a direction and a name', async ({ page }) => {
  await page.goto('/pages/divider.html');
  await expect(divider(page, 'plain').base).toHaveRole('separator');
  await expect(divider(page, 'or').base).toHaveAccessibleName('or');
  await expect(divider(page, 'upright').base).toHaveAttribute('aria-orientation', 'vertical');
  const flat = (await page.getByTestId('plain').boundingBox())!;
  const upright = await page.getByTestId('upright__base').evaluate((el) => {
    const { paddingLeft, paddingRight } = getComputedStyle(el);
    const { width, height } = el.getBoundingClientRect();
    return { line: width - parseFloat(paddingLeft) - parseFloat(paddingRight), height };
  });
  expect(flat.width).toBeGreaterThan(200);
  expect(upright.height).toBeGreaterThan(upright.line * 5);
});

test('bb-divider keeps its space on a page that resets every margin', async ({ page }) => {
  await page.goto('/pages/divider.html');
  await page.addStyleTag({ content: '* { margin: 0; padding: 0; }' });
  const gap = await page.getByTestId('upright').evaluate((el) => {
    const range = document.createRange();
    range.selectNode(el.previousSibling!);
    const line = el.shadowRoot!.querySelector('[part="base"]')!.getBoundingClientRect();
    const before = getComputedStyle(el.shadowRoot!.querySelector('[part="base"]')!);
    return line.left + parseFloat(before.paddingLeft) - range.getBoundingClientRect().right;
  });
  expect(gap).toBeGreaterThanOrEqual(8);
  expect((await page.getByTestId('plain').boundingBox())!.height).toBeGreaterThan(20);
});
