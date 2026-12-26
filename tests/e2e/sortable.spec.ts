/** E2E tests for bb-sortable on the playground fixture page `/pages/sortable.html`. */
import { type Page, test } from '@playwright/test';

import { sortable, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/sortable.html');
});

const order = (page: Page, id: string) =>
  page.getByTestId(id).evaluate((el) => [...el.children].map((child) => child.textContent));

test('drags an entry with the pointer, and puts it back on Escape', async ({ page }) => {
  const { host } = sortable(page, 'tasks');
  const handle = host.getByRole('button', { name: 'Move Water the plants' });
  const a = (await handle.boundingBox())!;
  const c = (await host.getByRole('button', { name: 'Move Call home' }).boundingBox())!;
  const x = a.x + a.width / 2;
  await page.mouse.move(x, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(x, c.y + c.height / 2, { steps: 6 });
  await expect(host).toHaveBbState('active');
  await page.mouse.up();
  await expect(host).toHaveBbState('idle');
  expect(await order(page, 'tasks')).toEqual([
    'Buy milk',
    'Call home',
    'Water the plants',
    'Write a letter',
  ]);
  await page.mouse.move(x, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(x, c.y, { steps: 6 });
  await page.keyboard.press('Escape');
  await page.mouse.up();
  expect((await order(page, 'tasks'))[0]).toBe('Buy milk');
});

test('entries of different heights land where they are shown', async ({ page }) => {
  const { host } = sortable(page, 'mixed');
  await host.getByRole('button', { name: 'Move One' }).focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('End');
  // Without the one that is picked up: it is tilted.
  const tops = (rows: string) =>
    host.locator(rows).evaluateAll((all) => all.map((row) => row.getBoundingClientRect().top));
  await host.evaluate((el) =>
    Promise.all(el.shadowRoot!.getAnimations().map((animation) => animation.finished)),
  );
  const shown = await tops('[part="item"]:not(.held)');
  await page.keyboard.press('Space');
  await expect(host).toHaveBbState('idle');
  expect((await tops('[part="item"]')).slice(0, 2)).toEqual(shown);
  expect((await order(page, 'mixed')).at(-1)).toBe('One');
});
