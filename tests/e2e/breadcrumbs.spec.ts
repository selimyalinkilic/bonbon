/** E2E tests for bb-breadcrumbs on the playground fixture page `/pages/breadcrumbs.html`. */
import { test } from '@playwright/test';

import { breadcrumbs, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/breadcrumbs.html');
});

test('stands in one line with signs between, the first entry without', async ({ page }) => {
  const { base, host, more } = breadcrumbs(page, 'way');
  await expect(base).toHaveRole('navigation');
  await expect(base).toHaveAccessibleName('Breadcrumbs');
  const signs = await host.evaluate((el) =>
    [...el.children].map((link) => getComputedStyle(link, '::before').content),
  );
  expect(signs).toEqual(['none', '""', '""', '""']);
  await expect(more).toHaveCount(0);
});

test('folds the pages between and shows them again', async ({ page }) => {
  const { host, more } = breadcrumbs(page, 'folded');
  await expect(host.locator('a:visible')).toHaveText(['Home', 'Beans']);
  const x = async (target: typeof more) => (await target.boundingBox())!.x;
  expect(await x(host.getByText('Home'))).toBeLessThan(await x(more));
  expect(await x(more)).toBeLessThan(await x(host.getByText('Beans')));
  await more.click();
  await expect(host.locator('a:visible')).toHaveText(['Home', 'Shop', 'Coffee', 'Beans']);
  await expect(host.getByText('Shop')).toBeFocused();
});
