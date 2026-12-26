/** bb-toast and bb-toast-region under a finger. */
import { test, type Locator, type Page } from '@playwright/test';

import { center, expectNoSidewaysScroll, expectOnScreen, swipe, type Point } from './helpers.js';
import { expect, setMotion, toast, waitForMotionIdle } from '../../packages/testing/src/main.js';

const NARROWEST = { width: 320, height: 568 };

/** Waits for the entrance transition, then checks the card lies inside the screen. */
async function expectCardOnScreen(page: Page, card: Locator): Promise<void> {
  await expect(card).toBeVisible();
  await expect(() => expectOnScreen(page, card)).toPass();
}

/** Taps the sticky button and waits until its toast has stopped moving. */
async function openSticky(page: Page) {
  await page.getByTestId('api-sticky-btn').tap();
  const sticky = toast(page, 'api-sticky');
  const card = page.getByTestId('api-sticky__toast');
  await expectCardOnScreen(page, card);
  return { host: page.getByTestId('api-sticky'), card, handle: sticky };
}

/** A point on the message text, so the finger never starts on a button. */
async function grip(page: Page, testId: string): Promise<Point> {
  return center(page.getByTestId(`${testId}__body`));
}

const left = async (target: Locator): Promise<number> => (await target.boundingBox())?.x ?? NaN;

/** Keeps the finger down long enough that the drag is too slow to count as a flick. */
async function rest(page: Page): Promise<void> {
  const start = await page.evaluate(() => performance.now());
  await expect
    .poll(() => page.evaluate((from) => performance.now() - from, start))
    .toBeGreaterThan(300);
}

async function expectTouchSize(target: Locator): Promise<void> {
  const box = await target.boundingBox();
  expect(box?.width, 'touch target width').toBeGreaterThanOrEqual(24);
  expect(box?.height, 'touch target height').toBeGreaterThanOrEqual(24);
}

test.describe('bb-toast on a phone', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/toast.html');
  });

  test.describe('fitting the screen', () => {
    test('toasts in the page and in the region fit the phone', async ({ page }) => {
      await expectCardOnScreen(page, page.getByTestId('standalone__toast'));
      await openSticky(page);
      await expectNoSidewaysScroll(page);
    });

    test('a long unbroken word wraps on the narrowest phone', async ({ page }) => {
      await page.setViewportSize(NARROWEST);
      await page.evaluate(() => {
        const el = document.createElement('bb-toast');
        el.setAttribute('data-testid', 'long');
        el.setAttribute('duration', '0');
        el.setAttribute('dismissible', '');
        el.setAttribute('heading', 'Teslimat adresi güncellendi ve kargo firmasına iletildi');
        el.textContent = 'https://example.com/' + 'a'.repeat(120);
        document.querySelector('bb-toast-region')?.append(el);
      });
      await expectCardOnScreen(page, page.getByTestId('long__toast'));
      await expectCardOnScreen(page, page.getByTestId('long__close'));
      await expectNoSidewaysScroll(page);
    });

    for (const [name, size] of [
      ['this phone', undefined],
      ['the narrowest phone', NARROWEST],
    ] as const) {
      test(`three stacked toasts stay on screen and reachable on ${name}`, async ({ page }) => {
        if (size) await page.setViewportSize(size);
        await page.getByTestId('api-burst-btn').tap();
        for (const i of [1, 2, 3]) {
          await expectCardOnScreen(page, page.getByTestId(`burst-${i}__toast`));
          await expectCardOnScreen(page, page.getByTestId(`burst-${i}__close`));
        }
        await expectNoSidewaysScroll(page);
        // A real tap fails if another toast of the stack covers the button.
        for (const i of [1, 2, 3, 4, 5]) {
          await page.getByTestId(`burst-${i}__close`).tap();
          await expect(page.getByTestId(`burst-${i}`)).toHaveCount(0);
        }
      });
    }
  });

  test.describe('tapping', () => {
    test('the close button is big enough and a tap removes the toast', async ({ page }) => {
      const { host } = await openSticky(page);
      const close = page.getByTestId('api-sticky__close');
      await expectTouchSize(close);
      await close.tap();
      await expect(host).toHaveCount(0);
    });

    test('the action button is big enough for a finger', async ({ page }) => {
      await openSticky(page);
      await expectTouchSize(page.getByRole('button', { name: 'Geri al' }));
    });

    test('a tap on the action runs it and removes the toast', async ({ page }) => {
      const { host } = await openSticky(page);
      await page.getByRole('button', { name: 'Geri al' }).tap();
      await expect(page.getByTestId('action-result')).toHaveText('undo');
      await expect(host).toHaveCount(0);
    });

    test('the timer waits while a finger rests and resumes when it lifts', async ({ page }) => {
      await page.getByTestId('api-info-btn').tap();
      await expectCardOnScreen(page, page.getByTestId('api-info__toast'));
      const host = page.getByTestId('api-info');
      const at = await grip(page, 'api-info');
      await swipe(page, at, at, {
        steps: 1,
        hold: async () => {
          await expect(host).toHaveAttribute('data-paused');
        },
      });
      await expect(host).not.toHaveAttribute('data-paused');
    });
  });

  test.describe('swiping', () => {
    for (const [side, dx] of [
      ['right', 140],
      ['left', -140],
    ] as const) {
      test(`a finger swipe to the ${side} follows the finger and dismisses`, async ({ page }) => {
        const { host, card } = await openSticky(page);
        const from = await grip(page, 'api-sticky');
        const start = await left(card);
        await swipe(
          page,
          from,
          { x: from.x + dx, y: from.y },
          {
            hold: async () => {
              await expect(host).toHaveAttribute('data-swiping');
              await expect
                .poll(async () => Math.sign((await left(card)) - start))
                .toBe(Math.sign(dx));
              await expectNoSidewaysScroll(page);
            },
          },
        );
        await expect(host).toHaveCount(0);
        await expectNoSidewaysScroll(page);
      });
    }

    test('a quick short flick dismisses', async ({ page }) => {
      const { host } = await openSticky(page);
      const from = await grip(page, 'api-sticky');
      await swipe(page, from, { x: from.x + 60, y: from.y }, { steps: 2 });
      await expect(host).toHaveCount(0);
    });

    test('a short slow swipe springs back and keeps the toast', async ({ page }) => {
      const { host, card, handle } = await openSticky(page);
      const from = await grip(page, 'api-sticky');
      const start = await left(card);
      await swipe(
        page,
        from,
        { x: from.x + 50, y: from.y },
        {
          hold: async () => {
            await expect.poll(async () => (await left(card)) - start).toBeGreaterThan(30);
            await rest(page);
          },
        },
      );
      await expect(host).not.toHaveAttribute('data-swiping');
      await expect.poll(() => left(card)).toBeCloseTo(start, 0);
      expect(await handle.state()).toBe('open');
    });

    test('a vertical drag on a toast does not dismiss it', async ({ page }) => {
      const { host, card } = await openSticky(page);
      const from = await grip(page, 'api-sticky');
      const start = await left(card);
      await swipe(page, from, { x: from.x, y: from.y - 120 });
      await expect(host).not.toHaveAttribute('data-swiping');
      await expect(host).toHaveBbState('open');
      await expect.poll(() => left(card)).toBeCloseTo(start, 0);
    });

    for (const testId of ['standalone', 'standalone-error']) {
      // The icon and the message are separate cases: a finger lands on either.
      for (const part of ['icon', 'body']) {
        test(`a swipe from the ${part} of the ${testId} toast dismisses it without a sideways scroll`, async ({
          page,
        }) => {
          const host = page.getByTestId(testId);
          await expectCardOnScreen(page, page.getByTestId(`${testId}__toast`));
          const from = await center(page.getByTestId(`${testId}__${part}`));
          await swipe(
            page,
            from,
            { x: from.x + 140, y: from.y },
            {
              hold: async () => {
                await expect(host).toHaveAttribute('data-swiping');
                await expectNoSidewaysScroll(page);
              },
            },
          );
          await expect(host).toHaveCount(0);
          await expectNoSidewaysScroll(page);
        });
      }
    }
  });
});

test.describe('bb-toast on a phone with motion', () => {
  test('a swiped toast finishes its exit and leaves the page as wide as before', async ({
    page,
  }) => {
    await setMotion(page, 'soft');
    await page.goto('/pages/toast.html');
    const { host } = await openSticky(page);
    await waitForMotionIdle(host);
    const from = await grip(page, 'api-sticky');
    await swipe(page, from, { x: from.x + 140, y: from.y });
    await expect(host).toHaveCount(0);
    await expectNoSidewaysScroll(page);
  });
});
