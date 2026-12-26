/** E2E tests for bb-scrollspy on the playground fixture page `/pages/scrollspy.html`. */
import { test } from '@playwright/test';

import { expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/scrollspy.html');
});

test('marks the section that is being read', async ({ page }) => {
  const current = page.locator('bb-scrollspy a[aria-current="location"]');
  const box = page.getByTestId('box');
  await expect(current).toHaveText('Beans');
  await page.getByTestId('it').evaluate((el) =>
    el.addEventListener('bb-reach', (event) => {
      el.dataset['reached'] = (event as CustomEvent<{ id: string }>).detail.id;
    }),
  );
  await box.evaluate((el) =>
    el.scrollTo(0, document.getElementById('water')!.offsetTop - el.offsetTop),
  );
  await expect(current).toHaveText('Water');
  await expect(page.getByTestId('it')).toHaveAttribute('data-reached', 'water');
  // The bar slides there.
  await expect
    .poll(async () => {
      const bar = (await page.getByTestId('it__bar').boundingBox())!;
      const link = (await current.boundingBox())!;
      return Math.abs(bar.y - link.y);
    })
    .toBeLessThan(2);
  // Too short to reach the top, but it is the end.
  await box.evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await expect(current).toHaveText('Time');
});

test('a chosen link stays marked, also when its section cannot reach the top', async ({ page }) => {
  const current = page.locator('bb-scrollspy a[aria-current="location"]');
  await page.getByRole('link', { name: 'Time' }).click();
  await expect(current).toHaveText('Time');
  await page.getByRole('link', { name: 'Beans' }).click();
  await expect(current).toHaveText('Beans');
  await expect(current).toHaveCount(1);
});
