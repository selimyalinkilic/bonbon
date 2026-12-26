/** E2E tests for bb-celebrate on the playground fixture page `/pages/celebrate.html`. */
import { test } from '@playwright/test';

import { celebrate, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'soft');
  await page.goto('/pages/celebrate.html');
});

test('throws pieces and cleans up after itself', async ({ page }) => {
  const { host } = celebrate(page, 'party');
  const pieces = page.locator('body > i[aria-hidden="true"]');
  await host.getByRole('button').click();
  await expect(pieces).toHaveCount(24);
  await expect(host).toHaveBbState('active');
  await expect(host).toHaveBbState('idle');
  await expect(pieces).toHaveCount(0);
});

test('starts from script and from its attribute', async ({ page }) => {
  const { host } = celebrate(page, 'quiet');
  await host.evaluate((el) => {
    el.addEventListener('bb-finish', () => (el.dataset['done'] = 'yes'));
    el.setAttribute('active', '');
  });
  await expect(host).toHaveAttribute('data-done', 'yes');
  await expect(host).not.toHaveAttribute('active');
});
