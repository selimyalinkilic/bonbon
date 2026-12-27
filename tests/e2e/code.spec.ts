/** E2E tests for bb-code on the playground fixture page `/pages/code.html`. */
import { test } from '@playwright/test';

import { code, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/code.html');
});

test('shows the text in it without the indent of the page, and follows it', async ({ page }) => {
  const { host, code: box, label } = code(page, 'text');
  await expect(box).toHaveAccessibleName('card.html');
  await expect(label).toHaveText('card.html');
  const lines = box.locator('.line');
  await expect(lines).toHaveCount(3);
  expect(await lines.first().textContent()).toBe('<bb-card heading="Beans">\n');
  expect(await lines.last().textContent()).toBe('</bb-card>\n');
  await expect(lines.nth(1)).toHaveAttribute('data-marked');
  await expect(lines.first().locator('.keyword').first()).toHaveText('<bb-card');
  await host.evaluate((el) => (el.textContent = '<i>'));
  await expect(lines).toHaveText(['<i>']);
  // Nothing in it becomes markup.
  await expect(box.locator('i')).toHaveCount(0);
});

test('a long line scrolls with the keyboard, or wraps', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  const { host, code: box } = code(page, 'text');
  await box.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => box.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  await host.evaluate((el) => el.toggleAttribute('wrap', true));
  await expect
    .poll(() => box.evaluate((el) => el.scrollWidth - el.clientWidth))
    .toBeLessThanOrEqual(0);
});

test('copies the code as it is', async ({ page }) => {
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (text: string) => void (document.title = JSON.stringify(text)) },
    }),
  );
  await code(page, 'value').copy.click();
  await expect(page).toHaveTitle('"const cups = 2; // two\\norder(cups);"');
});
