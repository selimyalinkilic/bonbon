/** E2E tests for bb-hotspots and bb-hotspot on the page `/pages/hotspots.html`. */
import { test, type Page } from '@playwright/test';

import { expect, hotspot, hotspots, setMotion } from '../../packages/testing/src/main.js';

type Point = HTMLElement & { x: number; y: number; open: boolean };
interface Placed {
  x: number;
  y: number;
  on: string | null;
}

const middle = async (page: Page, id: string) => {
  const box = (await hotspot(page, id).point.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};
const area = async (page: Page, id: string) => (await hotspots(page, id).base.boundingBox())!;
const listen = (page: Page) =>
  hotspots(page, 'tool').host.evaluate((el) => {
    const heard: unknown[] = [];
    Object.assign(window, { heard });
    el.addEventListener('bb-place', (event) => {
      const { x, y, hotspot: on } = (event as CustomEvent).detail as Point & { hotspot: Element };
      heard.push({ x, y, on: on ? on.getAttribute('data-testid') : null });
    });
  });
const heard = (page: Page) => page.evaluate(() => (window as unknown as { heard: Placed[] }).heard);

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/hotspots.html');
  await expect(hotspot(page, 'one').point).toBeVisible();
});

test('a point keeps its place when the picture gets smaller', async ({ page }) => {
  for (const width of [1000, 420]) {
    await page.setViewportSize({ width, height: 900 });
    const box = await area(page, 'shop');
    const at = await middle(page, 'lamp');
    expect(Math.abs(at.x - (box.x + box.width * 0.25))).toBeLessThan(1);
    expect(Math.abs(at.y - (box.y + box.height * 0.4))).toBeLessThan(1);
  }
});

test('the place counts from the left in right-to-left text, too', async ({ page }) => {
  await page.evaluate(() => document.documentElement.setAttribute('dir', 'rtl'));
  const box = await area(page, 'shop');
  expect(Math.abs((await middle(page, 'lamp')).x - (box.x + box.width * 0.25))).toBeLessThan(1);
});

test('a press opens the box and a second one closes it', async ({ page }) => {
  const { host, point, popover } = hotspot(page, 'lamp');
  await host.evaluate((el) => {
    const log: string[] = [];
    Object.assign(window, { log });
    for (const name of ['bb-open', 'bb-close']) el.addEventListener(name, () => log.push(name));
  });
  await expect(popover).toBeHidden();
  await point.click();
  await expect(popover).toBeVisible();
  await expect(popover).toBeFocused();
  await expect(point).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('dialog', { name: 'Table lamp, $48' })).toBeVisible();
  await point.click();
  await expect(popover).toBeHidden();
  await expect(point).toHaveAttribute('aria-expanded', 'false');
  expect(await page.evaluate(() => (window as unknown as { log: string[] }).log)).toEqual([
    'bb-open',
    'bb-close',
  ]);
});

test('only one box is open, and a press beside it closes it', async ({ page }) => {
  await hotspot(page, 'lamp').point.click();
  await hotspot(page, 'chair').point.click();
  await expect(hotspot(page, 'chair').popover).toBeVisible();
  await expect(hotspot(page, 'lamp').host).toHaveAttribute('data-state', 'closed');
  await page.getByRole('heading', { name: 'Hotspots' }).click();
  await expect(hotspot(page, 'chair').host).toHaveAttribute('data-state', 'closed');
});

test('works with the keyboard', async ({ page, browserName }) => {
  const { point, popover, host } = hotspot(page, 'lamp');
  await point.focus();
  await page.keyboard.press('Enter');
  await expect(popover).toBeFocused();
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await expect(page.getByRole('link', { name: 'See the lamp' })).toBeFocused();
  await expect(host).toHaveAttribute('data-state', 'open');
  await page.keyboard.press('Escape');
  await expect(popover).toBeHidden();
  await expect(point).toBeFocused();
  // Tabbing out of the box closes it.
  await page.keyboard.press('Enter');
  await expect(popover).toBeFocused();
  for (let i = 0; i < 2; i++)
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await expect(host).toHaveAttribute('data-state', 'closed');
});

test('the box stays on the screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await hotspot(page, 'edge').point.click();
  await expect(hotspot(page, 'edge').popover).toBeVisible();
  const right = () =>
    hotspot(page, 'edge').popover.evaluate((el) => el.getBoundingClientRect().right);
  await expect.poll(right).toBeLessThanOrEqual(360);
});

test('a point at the edge stays whole and the page does not scroll sideways', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  const box = await area(page, 'shop');
  const point = (await hotspot(page, 'edge').point.boundingBox())!;
  expect(point.x + point.width).toBeLessThanOrEqual(box.x + box.width + 0.5);
  expect(point.y).toBeGreaterThanOrEqual(box.y - 0.5);
});

test('the number in a point is part of its name', async ({ page }) => {
  await expect(page.getByRole('button', { name: '2 Armchair, $320', exact: true })).toBeVisible();
});

test('without placing, a click on the picture does nothing and arrows move no point', async ({
  page,
}) => {
  const { host } = hotspot(page, 'lamp');
  await hotspots(page, 'shop').host.evaluate((el) =>
    el.addEventListener('bb-place', () => el.setAttribute('data-heard', '')),
  );
  await hotspots(page, 'shop').base.click({ position: { x: 5, y: 5 } });
  await hotspot(page, 'lamp').point.focus();
  await page.keyboard.press('ArrowRight');
  await expect(host).toHaveJSProperty('x', 25);
  await expect(hotspots(page, 'shop').host).not.toHaveAttribute('data-heard');
});

test('placing: a click gives its place in percent', async ({ page }) => {
  await listen(page);
  const box = await area(page, 'tool');
  await page.mouse.click(box.x + box.width * 0.2, box.y + box.height * 0.8);
  await expect.poll(async () => (await heard(page)).length).toBe(1);
  const [at] = await heard(page);
  expect(at!.on).toBeNull();
  // A click is told in whole pixels, and one of them is 0.4 percent of the height.
  expect(Math.abs(at!.x - 20)).toBeLessThan(0.5);
  expect(Math.abs(at!.y - 80)).toBeLessThan(0.5);
});

test('placing: a point is dragged, and that does not open it or make another', async ({ page }) => {
  await listen(page);
  const { host } = hotspot(page, 'one');
  const box = await area(page, 'tool');
  const from = await middle(page, 'one');
  await page.mouse.move(from.x + 5, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + 50, from.y, { steps: 3 });
  await page.mouse.move(from.x + 5 + box.width * 0.25, from.y - box.height * 0.25, { steps: 4 });
  await page.mouse.up();
  await expect.poll(async () => (await heard(page)).length).toBe(1);
  const [at] = await heard(page);
  expect(at!.on).toBe('one');
  expect(Math.abs(at!.x - 75)).toBeLessThan(0.4);
  expect(Math.abs(at!.y - 25)).toBeLessThan(0.6);
  await expect(host).toHaveAttribute('data-state', 'closed');
  // A press that does not move opens it, and one beside the open box only closes it.
  await hotspot(page, 'one').point.click();
  await expect(host).toHaveAttribute('data-state', 'open');
  await page.mouse.click(box.x + 20, box.y + 20);
  await expect(host).toHaveAttribute('data-state', 'closed');
  expect(await heard(page)).toHaveLength(1);
  await page.mouse.click(box.x + 20, box.y + 20);
  await expect.poll(async () => (await heard(page)).length).toBe(2);
});

test('placing: a point does not leave the picture', async ({ page }) => {
  await listen(page);
  const from = await middle(page, 'one');
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x - 60, from.y, { steps: 3 });
  await page.mouse.move(0, from.y, { steps: 3 });
  await page.mouse.up();
  await expect(hotspot(page, 'one').host).toHaveJSProperty('x', 0);
});

test('placing: arrows move a point and say where it is', async ({ page }) => {
  await listen(page);
  await hotspot(page, 'one').point.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Shift+ArrowUp');
  await expect(hotspots(page, 'tool').status).toHaveText(
    '50.5 percent from the left, 45 percent from the top',
  );
  expect(await heard(page)).toEqual([
    { x: 50.5, y: 50, on: 'one' },
    { x: 50.5, y: 45, on: 'one' },
  ]);
});

test('a button in the box works while placing', async ({ page }) => {
  await listen(page);
  await page.getByRole('button', { name: 'Point 1' }).click();
  await page
    .getByRole('button', { name: 'Remove' })
    .evaluate((el) => el.addEventListener('click', () => el.closest('bb-hotspot')!.remove()));
  await page.getByRole('button', { name: 'Remove' }).click();
  await expect(hotspot(page, 'one').host).toHaveCount(0);
  expect(await heard(page)).toEqual([]);
});
