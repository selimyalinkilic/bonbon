/** E2E tests for bb-qr-code on the playground fixture page `/pages/qr-code.html`. */
import { test } from '@playwright/test';

import { expect, qrCode, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/qr-code.html');
});

test('is an image with a name, and follows its value', async ({ page }) => {
  const { host, code } = qrCode(page, 'code');
  await expect(code).toHaveAccessibleName('QR code: https://example.com');
  const before = await code.locator('path').last().getAttribute('d');
  await host.evaluate((el) => el.setAttribute('value', 'https://example.com/other'));
  await expect(code.locator('path').last()).not.toHaveAttribute('d', before!);
  await host.evaluate((el) => ((el as HTMLElement & { value: string }).value = 'a'.repeat(3000)));
  await expect(host).toHaveAttribute('data-state', 'invalid');
  await expect(host).toContainText('too long');
});

test('a logo stands in the middle of the code', async ({ page }) => {
  const { host, base } = qrCode(page, 'logo');
  const outer = (await base.boundingBox())!;
  const logo = (await host.locator('img').boundingBox())!;
  expect(logo.width).toBeLessThan(outer.width * 0.2);
  expect(logo.x + logo.width / 2).toBeCloseTo(outer.x + outer.width / 2, 0);
  expect(logo.y + logo.height / 2).toBeCloseTo(outer.y + outer.height / 2, 0);
});
