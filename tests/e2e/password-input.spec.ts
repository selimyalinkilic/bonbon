/** E2E tests for bb-password-input on the playground fixture page `/pages/password-input.html`. */
import { test } from '@playwright/test';

import { passwordInput, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/password-input.html');
});

test('fills the bars, ticks the rules and shows the password', async ({ page }) => {
  const field = passwordInput(page, 'new');
  await field.input.focus();
  await page.keyboard.type('abc');
  await expect(field.strength).toHaveAttribute('data-level', '1');
  await expect(field.strength).toContainText('Weak');
  await field.input.blur();
  await expect(field.host).toHaveBbState('invalid');
  await field.input.fill('Plum7-Otter-Kite');
  await expect(field.strength).toHaveAttribute('data-level', '4');
  await expect(field.host).toHaveBbState('valid');
  await expect(field.rules.locator('li[data-met]')).toHaveCount(3);
  await field.reveal.click();
  await expect(field.input).toHaveAttribute('type', 'text');
  await expect(passwordInput(page, 'current').strength).toHaveCount(0);
});
