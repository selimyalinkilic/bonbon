/**
 * E2E tests for bb-theme-toggle on the playground fixture page `/pages/theme-toggle.html`.
 *
 * The page's inline theme script in <head> is the same one the SSR frameworks inline. The first
 * paint check records `data-theme` while the document parses, so a stored theme is in place
 * before the first frame and never flashes.
 */
import { test } from '@playwright/test';

import { expect, themeToggle } from '../../packages/testing/src/main.js';

type ThemeWindow = Window & {
  __themeAtDcl?: string | null;
  __themeSeen?: (string | null)[];
  __themeEvent?: { mode: string; resolved: string };
};

test.describe('bb-theme-toggle', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/pages/theme-toggle.html');
  });

  test('a click cycles light and dark, sets data-theme on the root and reports the mode', async ({
    page,
  }) => {
    const toggle = themeToggle(page, 'default');
    await expect(toggle.host).toHaveBbState('system');

    await toggle.click();
    await expect(toggle.host).toHaveBbState('dark');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await toggle.click();
    await expect(toggle.host).toHaveBbState('light');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test('the choice is saved to localStorage and a cookie, and survives a reload', async ({
    page,
  }) => {
    await themeToggle(page, 'default').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    expect(await page.evaluate(() => localStorage.getItem('bb-theme'))).toBe('dark');
    const cookie = (await page.context().cookies()).find((c) => c.name === 'bb-theme');
    expect(cookie?.value).toBe('dark');

    await page.reload();
    await expect(themeToggle(page, 'default').host).toHaveBbState('dark');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('a stored dark theme is on the root before the first paint', async ({ page }) => {
    await page.evaluate(() => localStorage.setItem('bb-theme', 'dark'));
    await page.addInitScript(() => {
      const w = window as ThemeWindow;
      w.__themeSeen = [];
      new MutationObserver(() =>
        w.__themeSeen?.push(document.documentElement.getAttribute('data-theme')),
      ).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-theme'] });
      document.addEventListener(
        'DOMContentLoaded',
        () => {
          w.__themeAtDcl = document.documentElement.getAttribute('data-theme');
        },
        { once: true },
      );
    });
    await page.reload();

    const seen = await page.evaluate(() => (window as ThemeWindow).__themeSeen ?? []);
    const atDcl = await page.evaluate(() => (window as ThemeWindow).__themeAtDcl);
    expect(atDcl).toBe('dark');
    // Every value the root ever had during load is the stored one: no light frame in between.
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.every((value) => value === 'dark')).toBe(true);
    await expect(themeToggle(page, 'default').host).toHaveBbState('dark');
  });

  test('Enter and Space on the focused button switch the theme', async ({ page }) => {
    const toggle = themeToggle(page, 'default');
    await toggle.toggleWithKeyboard();
    await expect(toggle.host).toHaveBbState('dark');

    await toggle.button.focus();
    await page.keyboard.press('Space');
    await expect(toggle.host).toHaveBbState('light');
  });

  test('Tab reaches the toggle from the element before it', async ({ page }) => {
    await page.getByTestId('before').focus();
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('default__button')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('after')).toBeFocused();
  });

  test('the three-way cycle visits light, dark and system and clears data-theme on system', async ({
    page,
  }) => {
    const toggle = themeToggle(page, 'three');
    const scope = page.getByTestId('scope');
    await expect(toggle.host).toHaveBbState('system');

    await toggle.click();
    await expect(toggle.host).toHaveBbState('light');
    await expect(scope).toHaveAttribute('data-theme', 'light');

    await toggle.click();
    await expect(toggle.host).toHaveBbState('dark');
    await expect(scope).toHaveAttribute('data-theme', 'dark');

    await toggle.click();
    await expect(toggle.host).toHaveBbState('system');
    expect(await scope.getAttribute('data-theme')).toBeNull();
  });

  test('storage-key="" keeps the three-way choice off localStorage', async ({ page }) => {
    await themeToggle(page, 'three').click();
    await expect(themeToggle(page, 'three').host).toHaveBbState('light');
    expect(await page.evaluate(() => localStorage.getItem('bb-theme'))).toBeNull();
  });

  test('bb-theme-change reaches the document with the mode and the resolved theme', async ({
    page,
  }) => {
    await page.evaluate(() => {
      document.addEventListener('bb-theme-change', (event) => {
        (window as ThemeWindow).__themeEvent = (event as CustomEvent).detail;
      });
    });
    await themeToggle(page, 'default').click();
    await expect
      .poll(() => page.evaluate(() => (window as ThemeWindow).__themeEvent))
      .toEqual({ mode: 'dark', resolved: 'dark' });
  });
});
