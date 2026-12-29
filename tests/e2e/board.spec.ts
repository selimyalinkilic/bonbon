/** E2E tests for bb-board on the playground fixture page `/pages/board.html`. */
import { test, type Locator, type Page } from '@playwright/test';

import { board, expect, setMotion } from '../../packages/testing/src/main.js';

const cards = (page: Page, id: string) =>
  page
    .getByTestId(id)
    .evaluate((el) =>
      (el as HTMLElement & { cards: Element[] }).cards.map((card) =>
        (card.childNodes[0]!.textContent ?? '').trim(),
      ),
    );
const box = async (locator: Locator) => (await locator.boundingBox())!;
/** The slotted text is not in the shadow row, so find the row by its handle. */
const row = (page: Page, text: string) => board(page, 'work').handle(text) as unknown as Locator;

const moves = (page: Page) =>
  page.evaluate(() => {
    const log: unknown[] = [];
    (window as unknown as { moves: unknown[] }).moves = log;
    document.querySelector('bb-board')!.addEventListener('bb-move', (event) => {
      const detail = { ...(event as CustomEvent<Record<string, unknown>>).detail };
      delete detail['element'];
      log.push(detail);
    });
  });
const seen = (page: Page) => page.evaluate(() => (window as unknown as { moves: unknown[] }).moves);

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/board.html');
  await expect(row(page, 'Order beans')).toBeVisible();
});

test('drags a card by its text to another column', async ({ page }) => {
  await moves(page);
  const from = await box(page.getByTestId('beans'));
  const under = await box(row(page, 'Print labels'));
  const target = await box(page.getByTestId('doing'));
  await page.mouse.move(from.x + 20, from.y + 10);
  await page.mouse.down();
  await page.mouse.move(target.x + 40, under.y + 10, { steps: 8 });
  await expect(page.getByTestId('work')).toHaveBbState('active');
  await expect(page.getByTestId('doing')).toHaveAttribute('data-target');
  await page.mouse.up();
  await expect(page.getByTestId('work')).toHaveBbState('idle');
  expect(await cards(page, 'doing')).toEqual(['Roast batch 12', 'Order beans', 'Print labels']);
  expect(await cards(page, 'todo')).toEqual(['Fix the grinder', 'Call the baker']);
  expect(await seen(page)).toEqual([{ from: 'todo', to: 'doing', fromIndex: 0, toIndex: 1 }]);
  await expect(page.getByTestId('doing__count')).toHaveText('3/2, over the limit');
  await expect(page.getByTestId('doing')).toHaveBbState('invalid');
});

test('drops into an empty column, and the words there go', async ({ page }) => {
  await expect(page.getByTestId('done__empty')).toBeVisible();
  const from = await box(row(page, 'Print labels'));
  const target = await box(page.getByTestId('done'));
  await page.mouse.move(from.x + 10, from.y + 10);
  await page.mouse.down();
  await page.mouse.move(target.x + target.width - 30, target.y + 200, { steps: 8 });
  await page.mouse.up();
  await expect.poll(() => cards(page, 'done')).toEqual(['Print labels']);
  await expect(page.getByTestId('done__empty')).toHaveCount(0);
  // The button below stays below, and is no card.
  const button = await box(page.getByRole('button', { name: 'Add a card' }));
  const landed = await box(row(page, 'Print labels'));
  expect(button.y).toBeGreaterThan(landed.y + landed.height);
});

test('a click stays a click, and a control in a card keeps the pointer', async ({ page }) => {
  await page.evaluate(() => {
    document.addEventListener('click', () => {
      document.body.dataset['clicks'] = String(Number(document.body.dataset['clicks'] ?? 0) + 1);
    });
  });
  const clicks = () => page.evaluate(() => document.body.dataset['clicks'] ?? '0');
  await page.getByTestId('beans').click();
  expect(await clicks()).toBe('1');
  const call = await box(page.getByTestId('call'));
  await page.mouse.move(call.x + 5, call.y + 5);
  await page.mouse.down();
  await page.mouse.move(call.x + 300, call.y, { steps: 4 });
  await expect(page.getByTestId('work')).toHaveBbState('idle');
  await page.mouse.up();
  const before = await clicks();
  // A drag that ends over its own card is no click.
  const beans = await box(page.getByTestId('beans'));
  await page.mouse.move(beans.x + 10, beans.y + 10);
  await page.mouse.down();
  await page.mouse.move(beans.x + 25, beans.y + 14, { steps: 4 });
  await page.mouse.up();
  await expect(page.getByTestId('work')).toHaveBbState('idle');
  expect(await clicks()).toBe(before);
  expect((await cards(page, 'todo'))[0]).toBe('Order beans');
});

test('Escape during a drag puts everything back', async ({ page }) => {
  const before = await cards(page, 'todo');
  const from = await box(page.getByTestId('beans'));
  await page.mouse.move(from.x + 20, from.y + 10);
  await page.mouse.down();
  await page.mouse.move(from.x + 420, from.y + 60, { steps: 6 });
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expect(page.getByTestId('work')).toHaveBbState('idle');
  expect(await cards(page, 'todo')).toEqual(before);
  const after = await box(page.getByTestId('beans'));
  expect([after.x, after.y]).toEqual([from.x, from.y]);
});

test('the keyboard moves across columns, says so and keeps the focus', async ({ page }) => {
  await row(page, 'Fix the grinder').focus();
  const said = page.getByTestId('work').getByRole('status').first();
  await page.keyboard.press('Space');
  await expect(said).toHaveText(/^Fix the grinder.* picked up, To do, place 2 of 3$/);
  await page.keyboard.press('ArrowRight');
  await expect(said).toHaveText('Doing, place 2 of 3');
  await page.keyboard.press('ArrowUp');
  await expect(said).toHaveText('Doing, place 1 of 3');
  await page.keyboard.press('Space');
  await expect
    .poll(() => cards(page, 'doing'))
    .toEqual(['Fix the grinder', 'Roast batch 12', 'Print labels']);
  await expect(row(page, 'Fix the grinder')).toBeFocused();
});

test('cards of different heights land where they are shown', async ({ page }) => {
  await row(page, 'Fix the grinder').focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(300);
  const tops = async () => [
    Math.round((await box(row(page, 'Order beans'))).y),
    Math.round((await box(row(page, 'Call the baker'))).y),
    Math.round((await box(row(page, 'Roast batch 12'))).y),
    Math.round((await box(row(page, 'Print labels'))).y),
  ];
  const shown = await tops();
  await page.keyboard.press('Space');
  await expect(page.getByTestId('work')).toHaveBbState('idle');
  expect(await tops()).toEqual(shown);
});

test('a page that cancels the event renders the order itself', async ({ page }) => {
  await page.getByTestId('work').evaluate((el) =>
    el.addEventListener('bb-move', (event) => {
      event.preventDefault();
      const { element } = (event as CustomEvent<{ element: Element }>).detail;
      queueMicrotask(() => document.querySelector('[data-testid="done"]')!.append(element));
    }),
  );
  await board(page, 'work').move('Print labels', 'ArrowRight');
  await expect.poll(() => cards(page, 'done')).toEqual(['Print labels']);
  await expect(row(page, 'Print labels')).toBeFocused();
});

test('a disabled board has no handles and does not move', async ({ page }) => {
  await expect(page.getByTestId('fixed').getByRole('button')).toHaveCount(0);
  const at = await box(page.getByTestId('fixed').getByText('24 parcels'));
  await page.mouse.move(at.x + 5, at.y + 5);
  await page.mouse.down();
  await page.mouse.move(at.x + 60, at.y + 5, { steps: 4 });
  await expect(page.getByTestId('fixed')).toHaveBbState('idle');
  await page.mouse.up();
});

test('on a narrow screen the board scrolls to the column', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await board(page, 'work').move('Order beans', 'ArrowRight', 'ArrowRight');
  await expect.poll(() => cards(page, 'done')).toEqual(['Order beans']);
  const at = await box(page.getByTestId('beans'));
  expect(at.x).toBeGreaterThanOrEqual(0);
  expect(at.x + at.width).toBeLessThanOrEqual(360);
});

test('the card travels to its place when it is dropped', async ({ page }) => {
  await setMotion(page, 'mechanical');
  await page.goto('/pages/board.html');
  const from = await box(row(page, 'Order beans'));
  const target = await box(page.getByTestId('done'));
  await page.mouse.move(from.x + 10, from.y + 10);
  await page.mouse.down();
  await page.mouse.move(target.x + target.width - 60, target.y + 150, { steps: 8 });
  const held = await box(row(page, 'Order beans'));
  // The watching begins before the drop: in a browser far away the first pictures would be missed.
  const done = page.getByTestId('done');
  const watched = await done.evaluateHandle((el) => {
    const all: number[] = [];
    const look = () => {
      const handle = el.shadowRoot!.querySelector('[part="handle"]');
      if (handle) all.push(handle.getBoundingClientRect().y);
      if (all.length < 60) requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
    return all;
  });
  await page.mouse.up();
  await expect.poll(() => watched.evaluate((all) => all.length)).toBe(60);
  const ys = await watched.jsonValue();
  // It starts near where it was let go, not at its place.
  expect(Math.abs(ys[0]! - held.y)).toBeLessThan(40);
  expect(ys.at(-1)!).toBeLessThan(held.y - 40);
});

test.describe('with single clicks', () => {
  test('a click on the handle, then one on a card of another column', async ({ page }) => {
    await moves(page);
    await row(page, 'Order beans').click();
    await expect(page.getByTestId('work')).toHaveBbState('active');
    await page.getByText('Print labels').click();
    await expect
      .poll(() => cards(page, 'doing'))
      .toEqual(['Roast batch 12', 'Order beans', 'Print labels']);
    await expect(page.getByTestId('work')).toHaveBbState('idle');
    await expect(row(page, 'Order beans')).toBeFocused();
    expect(await seen(page)).toEqual([{ from: 'todo', to: 'doing', fromIndex: 0, toIndex: 1 }]);
  });

  test('a click on a column puts the card at its end, also when it is empty', async ({ page }) => {
    await row(page, 'Order beans').click();
    await page.getByTestId('done__empty').click();
    await expect.poll(() => cards(page, 'done')).toEqual(['Order beans']);
    await row(page, 'Order beans').click();
    await page.getByTestId('todo__heading').click();
    await expect.poll(async () => (await cards(page, 'todo')).at(-1)).toBe('Order beans');
  });

  test('within a column the card takes the place of the one that is clicked', async ({ page }) => {
    await row(page, 'Order beans').click();
    await row(page, 'Fix the grinder').click();
    await expect
      .poll(() => cards(page, 'todo'))
      .toEqual(['Fix the grinder', 'Order beans', 'Call the baker']);
  });

  test('a click on itself, outside, on a button or Escape leaves the order', async ({ page }) => {
    const before = [await cards(page, 'todo'), await cards(page, 'done')];
    for (const leave of [
      () => row(page, 'Order beans').click(),
      () => page.getByRole('heading').click(),
      () => page.getByRole('button', { name: 'Add a card' }).click(),
      () => page.keyboard.press('Escape'),
    ]) {
      await row(page, 'Order beans').click();
      await expect(page.getByTestId('work')).toHaveBbState('active');
      await leave();
      await expect(page.getByTestId('work')).toHaveBbState('idle');
      expect([await cards(page, 'todo'), await cards(page, 'done')]).toEqual(before);
    }
  });
});
