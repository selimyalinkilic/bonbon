/** E2E tests for bb-sidebar on the playground fixture page `/pages/sidebar.html`. */
import { test } from '@playwright/test';

import { sidebar, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/sidebar.html');
});

test('folds to its icons and back', async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 800 });
  const { host, toggle } = sidebar(page, 'it');
  const width = () => host.evaluate((el) => el.getBoundingClientRect().width);
  const wide = await width();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(await width()).toBeLessThan(wide / 2);
  await expect(host.getByRole('link', { name: 'Customers' })).toBeVisible();
  await toggle.click();
  expect(await width()).toBe(wide);
});

test('is a drawer on a small screen and closes when a page is chosen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  const { host } = sidebar(page, 'it');
  await expect(host.getByRole('navigation')).toBeHidden();
  await page.getByTestId('opener').evaluate((el) =>
    el.addEventListener('click', () => {
      (document.getElementById('side') as HTMLElement & { show(): void }).show();
    }),
  );
  await page.getByTestId('opener').click();
  await expect(host.getByRole('dialog')).toBeVisible();
  await host.getByRole('link', { name: 'Customers' }).click();
  await expect(host.getByRole('dialog')).toBeHidden();
  await expect(page).toHaveURL(/#customers$/);
  await page.setViewportSize({ width: 1100, height: 800 });
  await expect(host.getByRole('navigation')).toBeVisible();
});
