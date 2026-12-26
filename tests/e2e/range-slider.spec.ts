/** E2E tests for bb-range-slider on the playground fixture page `/pages/range-slider.html`. */
import { test, type Page } from '@playwright/test';

import { expect, setMotion } from '../../packages/testing/src/main.js';

const value = (page: Page, id: string) =>
  page.getByTestId(id).evaluate((el) => (el as HTMLElement & { value: string }).value);
const middle = async (page: Page, id: string) => {
  const box = (await page.getByTestId(id).boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/range-slider.html');
});

test('names the group and both thumbs', async ({ page }) => {
  const host = page.getByTestId('it');
  await expect(host.getByRole('group', { name: 'Price' })).toBeVisible();
  await expect(host.getByRole('slider', { name: 'Lowest' })).toHaveValue('20');
  await expect(host.getByRole('slider', { name: 'Highest' })).toHaveValue('80');
  await expect(page.getByTestId('it__value')).toHaveText('20 – 80');
});

test('fills the track between the thumbs', async ({ page }) => {
  for (const id of ['it', 'rtl']) {
    const low = await middle(page, `${id}__thumb-low`);
    const high = await middle(page, `${id}__thumb-high`);
    expect(Math.sign(high.x - low.x), id).toBe(id === 'rtl' ? -1 : 1);
    const fill = (await page.getByTestId(`${id}__fill`).boundingBox())!;
    const edge = id === 'rtl' ? fill.x : fill.x + fill.width;
    expect(Math.abs(edge - high.x), id).toBeLessThan(1);
  }
});

test('dragging moves the nearer thumb and stops at the other one', async ({ page }) => {
  await page.getByTestId('it').evaluate((el) => {
    for (const type of ['input', 'change'])
      el.addEventListener(type, () => {
        el.dataset[type] = String(Number(el.dataset[type] ?? 0) + 1);
      });
  });
  const from = await middle(page, 'it__thumb-low');
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + 40, from.y, { steps: 4 });
  const half = await middle(page, 'it__thumb-low');
  expect(Math.abs(half.x - from.x - 40)).toBeLessThan(3);
  await page.mouse.move(from.x + 400, from.y, { steps: 4 });
  await page.mouse.up();
  expect(await value(page, 'it')).toBe('80/80');
  const host = page.getByTestId('it');
  await expect(host).toHaveAttribute('data-change', '1');
  expect(Number(await host.getAttribute('data-input'))).toBeGreaterThan(1);
  await expect(host).not.toHaveAttribute('data-dragging');
});

test('two thumbs in one place can be pulled apart both ways', async ({ page }) => {
  for (const [by, wanted] of [
    [-60, /^[1-4]\d\/50$/],
    [60, /^50\/[6-9]\d$/],
  ] as const) {
    // Not a reload: Firefox would bring the moved thumbs back.
    await page.goto('/pages/range-slider.html');
    const from = await middle(page, 'same__thumb-high');
    await page.mouse.move(from.x + Math.sign(by) * 3, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x + by, from.y, { steps: 4 });
    await page.mouse.up();
    expect(await value(page, 'same')).toMatch(wanted);
  }
});

test('the arrow keys follow the reading direction', async ({ page }) => {
  await page.getByTestId('rtl__low').focus();
  await page.keyboard.press('ArrowLeft');
  expect(await value(page, 'rtl')).toBe('26/75');
});

test('is sent with the form and goes back on reset', async ({ page }) => {
  const sent = () =>
    page.getByTestId('form').evaluate((f) => new FormData(f as HTMLFormElement).get('tip'));
  expect(await sent()).toBe('5/10');
  await page.getByTestId('tip__high').focus();
  await page.keyboard.press('End');
  expect(await sent()).toBe('5/20');
  await page.getByTestId('reset').click();
  await expect.poll(() => value(page, 'tip')).toBe('5/10');
});

test('stays inside when it becomes narrower, without sliding there', async ({ page }) => {
  await setMotion(page, 'soft');
  const past = await page.getByTestId('it').evaluate(async (host: HTMLElement) => {
    // After the next paint: what a person sees, not what is only computed.
    const painted = () => new Promise((done) => requestAnimationFrame(() => setTimeout(done, 0)));
    const thumb = [...host.shadowRoot!.querySelectorAll('[part~="thumb"]')].at(-1)!;
    const input = [...host.shadowRoot!.querySelectorAll('input')].at(-1)!;
    input.value = '100';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    host.style.inlineSize = '700px';
    await new Promise((done) => setTimeout(done, 1500));
    const found: number[] = [];
    for (const width of [500, 300, 200]) {
      host.style.inlineSize = `${width}px`;
      await painted();
      found.push(thumb.getBoundingClientRect().right - host.getBoundingClientRect().right);
    }
    return Math.max(...found);
  });
  expect(past).toBeLessThan(6);
});
