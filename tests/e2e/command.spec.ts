/** E2E tests for bb-command on the playground fixture page `/pages/command.html`. */
import { test } from '@playwright/test';

import { command, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/command.html');
});

test('finds a command, runs it and gives the focus back', async ({ page }) => {
  const palette = command(page, 'commands');
  await page.evaluate(() => {
    document.querySelector('[value="theme"]')!.addEventListener('click', () => {
      document.getElementById('log')!.textContent = 'theme';
    });
  });
  await page.locator('#opener').focus();
  await page.keyboard.press('Control+k');
  await expect(palette.input).toBeFocused();
  await expect(palette.list.getByRole('option')).toHaveCount(5);
  await expect(palette.list.getByRole('group')).toHaveCount(3);
  await page.keyboard.type('night');
  await expect(palette.list.getByRole('option')).toHaveText(['Change the theme']);
  await page.keyboard.press('Enter');
  await expect(palette.panel).toBeHidden();
  await expect(page.locator('#log')).toHaveText('theme');
  await expect(page.locator('#opener')).toBeFocused();
  // It starts empty the next time.
  await page.keyboard.press('Control+k');
  await expect(palette.input).toHaveValue('');
  await page.keyboard.type('zzz');
  await expect(palette.panel).toContainText('No command matches');
  await page.keyboard.press('Escape');
  await expect(palette.panel).toBeHidden();
});

test('follows a link and closes with a click beside it', async ({ page }) => {
  const palette = command(page, 'commands');
  await palette.host.evaluate((el) => (el as HTMLElement & { show(): void }).show());
  await palette.list.getByRole('option', { name: 'Help pages' }).click();
  await expect(page).toHaveURL(/#help$/);
  await page.keyboard.press('Control+k');
  await expect(palette.panel).toBeVisible();
  await page.mouse.click(5, 300);
  await expect(palette.panel).toBeHidden();
});
