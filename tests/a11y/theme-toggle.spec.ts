/**
 * Accessibility checks for bb-theme-toggle: a native button with a name that says where it goes,
 * the pressed state of the two-way cycle, and keyboard activation. The axe-core scan lives in
 * axe.spec.ts.
 */
import { test } from '@playwright/test';

import { expect, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-theme-toggle accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/theme-toggle.html');
  });

  test('the toggle is a button named for the theme it switches to', async ({ page }) => {
    const button = page.getByTestId('default__button');
    await expect(button).toHaveAccessibleName('Dark theme');
    await expect(page.getByTestId('default')).toMatchAriaSnapshot(`
      - button "Dark theme" [pressed=false]
    `);
  });

  test('the three-way cycle names the next mode and is not a pressed button', async ({ page }) => {
    const button = page.getByTestId('three__button');
    await expect(button).toHaveAccessibleName('Switch to light theme');
    await expect(button).not.toHaveAttribute('aria-pressed', /.*/);
  });

  test('the pressed state follows the resolved theme', async ({ page }) => {
    const button = page.getByTestId('default__button');
    await expect(button).toHaveAttribute('aria-pressed', 'false');
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
  });

  test('a focused toggle changes theme with Enter and with Space', async ({ page }) => {
    const host = page.getByTestId('default');
    await page.getByTestId('default__button').focus();
    await page.keyboard.press('Enter');
    await expect(host).toHaveBbState('dark');
    await page.getByTestId('default__button').focus();
    await page.keyboard.press('Space');
    await expect(host).toHaveBbState('light');
  });

  test('the toggle is reachable by Tab in document order', async ({ page }) => {
    await page.getByTestId('before').focus();
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('default__button')).toBeFocused();
  });
});
