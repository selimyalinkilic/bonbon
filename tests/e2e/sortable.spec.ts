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

test.describe('with single clicks', () => {
  const start = ['Water the plants', 'Buy milk', 'Call home', 'Write a letter'];
  const handle = (page: Page, name: string) =>
    sortable(page, 'tasks').host.getByRole('button', { name: `Move ${name}` });

  test('a click on the handle, then one on another entry', async ({ page }) => {
    const { host } = sortable(page, 'tasks');
    await handle(page, 'Water the plants').click();
    await expect(host).toHaveBbState('active');
    await expect(handle(page, 'Water the plants')).toHaveAttribute('aria-pressed', 'true');
    await page.getByText('Call home').click();
    await expect(host).toHaveBbState('idle');
    const moved = ['Buy milk', 'Call home', 'Water the plants', 'Write a letter'];
    expect(await order(page, 'tasks')).toEqual(moved);
    await expect(handle(page, 'Water the plants')).toBeFocused();
    // Upwards, and onto a handle instead of the text.
    await handle(page, 'Write a letter').click();
    await handle(page, 'Buy milk').click();
    await expect(host).toHaveBbState('idle');
    expect((await order(page, 'tasks'))[0]).toBe('Write a letter');
  });

  test('a click on itself, outside or Escape leaves the order', async ({ page }) => {
    const { host } = sortable(page, 'tasks');
    for (const leave of [
      () => handle(page, 'Buy milk').click(),
      () => page.getByRole('heading').click(),
      () => page.keyboard.press('Escape'),
    ]) {
      await handle(page, 'Buy milk').click();
      await expect(host).toHaveBbState('active');
      await leave();
      await expect(host).toHaveBbState('idle');
      expect(await order(page, 'tasks')).toEqual(start);
    }
  });

  test('the arrow keys go on from the click, and Space clicks nothing', async ({ page }) => {
    const { host } = sortable(page, 'tasks');
    await handle(page, 'Water the plants').click();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Space');
    await expect(host).toHaveBbState('idle');
    expect((await order(page, 'tasks'))[1]).toBe('Water the plants');
  });

  test('the click that puts an entry down is none for the page', async ({ page }) => {
    await page.evaluate(() => {
      document
        .querySelector('[data-testid="tasks"]')!
        .children[2]!.addEventListener('click', () => (document.title = 'clicked'));
    });
    await handle(page, 'Buy milk').click();
    await page.getByText('Call home').click();
    expect((await order(page, 'tasks'))[2]).toBe('Buy milk');
    expect(await page.title()).not.toBe('clicked');
  });
});
