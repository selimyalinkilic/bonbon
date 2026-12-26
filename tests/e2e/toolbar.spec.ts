/** E2E tests for bb-toolbar on the playground fixture page `/pages/toolbar.html`. */
import { test } from '@playwright/test';

import { toolbar, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/toolbar.html');
});

test('is one tab stop and comes back to the control used last', async ({ page }) => {
  await page.getByRole('link', { name: 'Before' }).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Bold' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('button', { name: 'Left' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'After' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('button', { name: 'Left' })).toBeFocused();
  await expect(toolbar(page, 'text').base).toHaveRole('toolbar');
});

test('toggles with the pointer and the keyboard', async ({ page }) => {
  await page.getByRole('button', { name: 'Italic' }).click();
  await expect(page.getByTestId('style')).toHaveJSProperty('value', 'bold italic');
  await page.getByRole('button', { name: 'Right' }).focus();
  await page.keyboard.press('Space');
  await expect(page.getByTestId('side')).toHaveJSProperty('value', 'right');
  await expect(page.getByRole('button', { name: 'Right' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Left' })).toHaveAttribute('aria-pressed', 'false');
});
