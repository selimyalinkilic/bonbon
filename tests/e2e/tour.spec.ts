/**
 * E2E tests for bb-tour on the playground fixture page `/pages/tour.html`: marking, placement,
 * scrolling, focus and motion. Every key is covered by the keyboard matrix.
 */
import { test, type Locator, type Page } from '@playwright/test';

import { expect, setMotion, tour, waitForMotionIdle } from '../../packages/testing/src/main.js';

const box = async (locator: Locator) => {
  const found = await locator.boundingBox();
  if (!found) throw new Error('no box');
  return found;
};

/** The frame stands around the part, 6 px away from it. */
async function expectMarked(page: Page, id: string): Promise<void> {
  await expect
    .poll(async () => {
      const part = await box(page.getByTestId(id));
      const spot = await box(page.getByTestId('tour__spot'));
      return [part.x - spot.x, part.y - spot.y, spot.width - part.width, spot.height - part.height]
        .map(Math.round)
        .join();
    })
    .toBe('6,6,12,12');
}

async function expectOnScreen(page: Page): Promise<void> {
  const card = await box(page.getByTestId('tour__card'));
  const { width, height } = page.viewportSize()!;
  expect(card.x).toBeGreaterThanOrEqual(7);
  expect(card.y).toBeGreaterThanOrEqual(7);
  expect(card.x + card.width).toBeLessThanOrEqual(width - 7);
  expect(card.y + card.height).toBeLessThanOrEqual(height - 7);
}

test.describe('bb-tour', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/tour.html');
  });

  test('goes from part to part and ends', async ({ page }) => {
    const it = tour(page, 'tour');
    await page.evaluate(() => {
      const log: string[] = [];
      (window as unknown as { log: string[] }).log = log;
      for (const name of ['bb-open', 'bb-step-change', 'bb-complete', 'bb-close'])
        document
          .querySelector('bb-tour')!
          .addEventListener(name, (e) =>
            log.push(`${name}${(e as CustomEvent<{ step: number }>).detail?.step ?? ''}`),
          );
    });
    await page.getByTestId('start').click();
    await expect(page.getByRole('dialog', { name: 'Welcome' })).toBeVisible();
    await expect(page.getByTestId('tour__position')).toHaveText('1 of 4');
    await expect(page.getByTestId('tour__next')).toBeFocused();
    await expect(page.getByTestId('tour__back')).toHaveCount(0);
    const card = await box(page.getByTestId('tour__card'));
    expect(card.x + card.width / 2).toBeCloseTo(page.viewportSize()!.width / 2, -1);

    await it.next();
    await expectMarked(page, 'search');
    await expect(page.getByRole('dialog', { name: 'Find an order' })).toBeVisible();
    await expect(page.getByTestId('one')).toBeHidden();
    await it.next();
    await expectMarked(page, 'new');
    const beside = await box(page.getByTestId('tour__card'));
    const button = await box(page.getByTestId('new'));
    expect(beside.x).toBeGreaterThanOrEqual(button.x + button.width);

    await it.next();
    await expect(page.getByTestId('help')).toBeInViewport({ ratio: 1 });
    await expectMarked(page, 'help');
    await expectOnScreen(page);
    await expect(page.getByTestId('tour__next')).toHaveText('Done');
    await it.next();
    await expect(page.getByTestId('tour__dialog')).toBeHidden();
    await expect(page.getByTestId('start')).toBeFocused();
    expect(await page.evaluate(() => (window as unknown as { log: string[] }).log)).toEqual([
      'bb-open',
      'bb-step-change2',
      'bb-step-change3',
      'bb-step-change4',
      'bb-complete',
      'bb-close',
    ]);

    // A finished tour starts over.
    await page.getByTestId('start').click();
    await expect(page.getByTestId('tour__position')).toHaveText('1 of 4');
  });

  test('keeps the focus when Back goes away, and the place when it is ended early', async ({
    page,
  }) => {
    const it = tour(page, 'tour');
    await page.getByTestId('start').click();
    await it.next();
    await it.back();
    await expect(page.getByTestId('tour__position')).toHaveText('1 of 4');
    await expect(page.getByTestId('tour__next')).toBeFocused();
    await it.next();
    await it.close();
    await expect(page.getByTestId('tour')).toHaveBbState('closed');
    await page.getByTestId('start').click();
    await expect(page.getByTestId('tour__position')).toHaveText('2 of 4');
  });

  test('the spot follows its part, and a hidden part leaves the card in the middle', async ({
    page,
  }) => {
    const it = tour(page, 'tour');
    await page.getByTestId('start').click();
    await it.next();
    await page.setViewportSize({ width: 500, height: 700 });
    await expectMarked(page, 'search');
    await page.evaluate(() => scrollTo(0, 40));
    await expectMarked(page, 'search');
    await page.getByTestId('new').evaluate((el) => (el.hidden = true));
    await it.next();
    await expect(page.getByTestId('tour__spot')).toHaveAttribute('data-empty');
    await expectOnScreen(page);
  });

  test('a page can stop the way to a step and choose another', async ({ page }) => {
    await page.getByTestId('tour').evaluate((el) =>
      el.addEventListener('bb-step-change', (event) => {
        event.preventDefault();
        (el as HTMLElement & { step: number }).step = 4;
      }),
    );
    await page.getByTestId('start').click();
    await tour(page, 'tour').next();
    await expect(page.getByTestId('tour__position')).toHaveText('4 of 4');
    await expectMarked(page, 'help');
  });
});

for (const motion of ['mechanical', 'reduced'] as const) {
  test(`bb-tour stays on a phone screen, clear of the marked part (${motion})`, async ({
    page,
  }) => {
    await setMotion(page, motion);
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto('/pages/tour.html');
    await page.getByTestId('start').click();
    for (const id of ['search', 'new', 'help']) {
      await tour(page, 'tour').next();
      await expectMarked(page, id);
      await waitForMotionIdle(page.getByTestId('tour'));
      await expectOnScreen(page);
      const card = await box(page.getByTestId('tour__card'));
      const part = await box(page.getByTestId(id));
      expect(
        card.y >= part.y + part.height || card.y + card.height <= part.y,
        `${id} is covered`,
      ).toBe(true);
    }
  });
}

test('bb-tour travels between two steps and fades out', async ({ page }) => {
  await setMotion(page, 'mechanical');
  await page.goto('/pages/tour.html');
  await page.getByTestId('start').click();
  await tour(page, 'tour').next();
  await expectMarked(page, 'search');
  await waitForMotionIdle(page.getByTestId('tour'));
  const from = (await box(page.getByTestId('tour__spot'))).x;
  const seen = await page.getByTestId('tour').evaluate(async (el) => {
    const spot = el.shadowRoot!.querySelector('[part~="spot"]')!;
    (el as HTMLElement & { next(): void }).next();
    const xs: number[] = [];
    for (let i = 0; i < 90; i += 1) {
      await new Promise(requestAnimationFrame);
      xs.push(spot.getBoundingClientRect().x);
    }
    return xs;
  });
  const to = seen.at(-1)!;
  expect(to).toBeGreaterThan(from + 50);
  expect(seen.some((x) => x > from + 10 && x < to - 10)).toBe(true);
  const fades = await page.getByTestId('tour').evaluate(async (el) => {
    const dialog = el.shadowRoot!.querySelector('dialog')!;
    (el as HTMLElement & { close(): void }).close();
    const values: number[] = [];
    for (let i = 0; i < 60; i += 1) {
      await new Promise(requestAnimationFrame);
      if (getComputedStyle(dialog).display !== 'none')
        values.push(Number(getComputedStyle(dialog).opacity));
    }
    return values;
  });
  expect(fades.some((value) => value > 0.05 && value < 0.95)).toBe(true);
});
