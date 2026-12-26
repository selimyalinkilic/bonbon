/** Shared checks for the phone projects (`mobile-chrome`, `mobile-safari`). */
import { test, type Locator, type Page } from '@playwright/test';

import { expect } from '../../packages/testing/src/main.js';

export interface Point {
  x: number;
  y: number;
}

export async function center(target: Locator): Promise<Point> {
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  if (!box) throw new Error('center: the element has no box');
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/**
 * A real finger drag, through the browser's own touch input. Only Chromium offers that, so a test
 * that swipes is skipped elsewhere. `hold` runs before the finger is lifted.
 */
export async function swipe(
  page: Page,
  from: Point,
  to: Point,
  options: { steps?: number; hold?: () => Promise<void> } = {},
): Promise<void> {
  test.skip(
    page.context().browser()?.browserType().name() !== 'chromium',
    'touch drags need the Chromium protocol',
  );
  const { steps = 10, hold } = options;
  const cdp = await page.context().newCDPSession(page);
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', points: Point[]) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
  await send('touchStart', [from]);
  for (let i = 1; i <= steps; i++) {
    const at = i / steps;
    await send('touchMove', [
      { x: from.x + (to.x - from.x) * at, y: from.y + (to.y - from.y) * at },
    ]);
  }
  await hold?.();
  await send('touchEnd', []);
  await cdp.detach();
}

/** The page does not scroll sideways: nothing is wider than the phone. */
export async function expectNoSidewaysScroll(page: Page): Promise<void> {
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(extra, 'pixels wider than the screen').toBeLessThanOrEqual(0);
}

/** The element lies inside the visible screen. */
export async function expectOnScreen(page: Page, target: Locator): Promise<void> {
  const box = await target.boundingBox();
  const size = page.viewportSize();
  if (!box || !size) throw new Error('expectOnScreen: no box or no viewport');
  expect(box.x).toBeGreaterThanOrEqual(-0.5);
  expect(box.y).toBeGreaterThanOrEqual(-0.5);
  expect(box.x + box.width).toBeLessThanOrEqual(size.width + 0.5);
  expect(box.y + box.height).toBeLessThanOrEqual(size.height + 0.5);
}
