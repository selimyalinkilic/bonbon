/** E2E tests for bb-copy-button on the playground fixture page `/pages/copy-button.html`. */
import { test } from '@playwright/test';

import { copyButton, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/copy-button.html');
});

test('answers a click and keeps its width', async ({ page }) => {
  // Not every browser lets a test use the clipboard.
  await page.evaluate(() => {
    const copied: string[] = [];
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: (text: string) => Promise.resolve(void copied.push(text)) },
    });
    Object.assign(window, { copied });
  });
  const { host } = copyButton(page, 'it');
  const width = () => host.evaluate((el) => el.getBoundingClientRect().width);
  const rest = await width();
  await host.click();
  await expect(host).toHaveBbState('complete');
  await expect(host.getByRole('status')).toHaveText('Copied');
  expect(await width()).toBe(rest);
  expect(await page.evaluate(() => (window as unknown as { copied: string[] }).copied)).toEqual([
    'npm i bonbon-ui',
  ]);
  await expect(host).toHaveBbState('idle');
});

test('shows the icon alone and keeps its name', async ({ page }) => {
  const { host } = copyButton(page, 'small');
  const button = host.getByRole('button', { name: 'Copy' });
  const box = (await button.boundingBox())!;
  expect(Math.abs(box.width - box.height)).toBeLessThan(1);
});
