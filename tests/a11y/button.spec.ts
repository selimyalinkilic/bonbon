/**
 * Accessibility checks for bb-button: the accessible tree (roles, names, states) and keyboard
 * activation. Uses Playwright's ARIA snapshot, so no extra accessibility engine is needed.
 * The axe-core scan lives in axe.spec.ts.
 */
import { test } from '@playwright/test';

import { button, expect, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-button accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/button.html');
  });

  test('states expose roles, names and toggle/disabled state', async ({ page }) => {
    await expect(page.getByTestId('story-states')).toMatchAriaSnapshot(`
      - button "Default"
      - button "Disabled" [disabled]
      - button "Saving"
      - button "Off" [pressed=false]
      - button "On" [pressed=true]
      - link "Link off"
    `);
  });

  test('a loading button is marked busy on its native control', async ({ page }) => {
    await expect(button(page, 'loading').base).toHaveAttribute('aria-busy', 'true');
    await expect(button(page, 'plain').base).not.toHaveAttribute('aria-busy');
  });

  test('a link button is exposed as a link, not a button', async ({ page }) => {
    await expect(page.getByRole('link', { name: 'Reload the page' })).toHaveAttribute(
      'href',
      '/pages/button.html',
    );
  });

  test('Tab reaches an enabled button and skips a disabled one', async ({ page }) => {
    await page.getByRole('button', { name: 'Default' }).focus();
    await page.keyboard.press('Tab');
    await expect(button(page, 'disabled').base).not.toBeFocused();
    await expect(page.getByRole('button', { name: 'Saving' }).first()).toBeFocused();
  });

  test('a focused toggle changes state with Space', async ({ page }) => {
    await button(page, 'pressed-off').base.focus();
    await page.keyboard.press('Space');
    await expect(page.getByTestId('pressed-off')).toHaveAttribute('data-pressed', 'on');
  });
});
