/** bb-dialog and bb-drawer under a finger, on a narrow screen. */
import { test, type Locator, type Page } from '@playwright/test';

import { center, expectNoSidewaysScroll, expectOnScreen, swipe, type Point } from './helpers.js';
import { expect, setMotion, waitForMotionIdle } from '../../packages/testing/src/main.js';

const EDGES = ['end', 'start', 'top', 'bottom'] as const;

/**
 * Connects each `open-<id>` button to its host, so that a real tap opens it. The fixtures have no
 * matching ids, and browsers send only `--` commands to custom elements.
 */
async function wireOpeners(page: Page, ids: readonly string[]): Promise<void> {
  await page.evaluate((list) => {
    for (const id of list) {
      const host = document.querySelector(`[data-testid="${id}"]`);
      const button = document.querySelector(`[data-testid="open-${id}"]`);
      if (!host || !button) throw new Error(`wireOpeners: no host or opener for ${id}`);
      host.id = `host-${id}`;
      button.setAttribute('commandfor', host.id);
      button.setAttribute('command', '--show');
    }
  }, ids);
}

async function expectOpen(page: Page, id: string): Promise<void> {
  await expect(page.getByTestId(id)).toHaveBbState('open');
  await waitForMotionIdle(page.getByTestId(id));
}

async function expectClosed(page: Page, id: string): Promise<void> {
  await expect(page.getByTestId(id)).toHaveBbState('closed');
  await waitForMotionIdle(page.getByTestId(id));
  await expect(page.getByTestId(`${id}__panel`)).toBeHidden();
}

async function tapOpen(page: Page, id: string): Promise<void> {
  await page.getByTestId(`open-${id}`).tap();
  await expectOpen(page, id);
}

/** Makes the page behind taller than the screen, so that it could scroll. */
async function makePageTall(page: Page): Promise<void> {
  await page.evaluate(() => {
    const filler = document.createElement('div');
    filler.style.blockSize = '300vh';
    document.querySelector('main')?.append(filler);
  });
}

/** Puts many paragraphs into the body of a dialog or drawer. */
async function fill(page: Page, id: string): Promise<void> {
  await page.getByTestId(id).evaluate((host) => {
    for (let i = 1; i <= 60; i++) {
      const line = document.createElement('p');
      line.textContent = `Line ${i}: a sentence long enough to wrap on a narrow phone screen.`;
      host.append(line);
    }
  });
}

const scrollTop = (target: Locator) => target.evaluate((el) => el.scrollTop);
const pageTop = (page: Page) => page.evaluate(() => scrollY);
/** Back to the top, once the page has stopped gliding after a swipe. */
async function rest(page: Page): Promise<void> {
  await expect(async () => {
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    for (let i = 0; i < 4; i++) {
      await frames(page);
      expect(await pageTop(page)).toBe(0);
    }
  }).toPass();
}
const frames = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
  );

/** A finger moving up the screen, which scrolls whatever is under it towards its end. */
async function flickUp(page: Page, from: Point): Promise<void> {
  await swipe(page, from, { x: from.x, y: Math.max(1, from.y - 250) });
  await frames(page);
}

/** Records the reasons of the close requests of a host. */
async function watch(page: Page, id: string): Promise<() => Promise<string[]>> {
  const host = page.getByTestId(id);
  await host.evaluate((el) => {
    el.addEventListener('bb-request-close', (event) => {
      const { reason } = (event as CustomEvent<{ reason: string }>).detail;
      el.dataset['reasons'] = `${el.dataset['reasons'] ?? ''} ${reason}`;
    });
  });
  return async () => ((await host.getAttribute('data-reasons')) ?? '').split(' ').filter(Boolean);
}

async function expectTouchSize(target: Locator): Promise<void> {
  const box = await target.boundingBox();
  expect(box?.width).toBeGreaterThanOrEqual(24);
  expect(box?.height).toBeGreaterThanOrEqual(24);
}

test.describe('bb-dialog on a phone', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/dialog.html');
    await wireOpeners(page, ['plain', 'sticky']);
  });

  test('a tap opens it and a tap on the close button closes it', async ({ page }) => {
    await tapOpen(page, 'plain');
    await expectTouchSize(page.getByTestId('plain__close'));
    await page.getByTestId('plain__close').tap();
    await expectClosed(page, 'plain');
  });

  test('every size fits the narrow screen', async ({ page }) => {
    await expectNoSidewaysScroll(page);
    for (const size of ['sm', 'md', 'lg', 'full']) {
      await page.getByTestId('plain').evaluate((el, value) => el.setAttribute('size', value), size);
      await tapOpen(page, 'plain');
      for (const part of ['panel', 'close']) {
        await expectOnScreen(page, page.getByTestId(`plain__${part}`));
      }
      await expectOnScreen(page, page.getByTestId('plain-confirm'));
      await expectNoSidewaysScroll(page);
      await page.getByTestId('plain__close').tap();
      await expectClosed(page, 'plain');
    }
  });

  test('a tap on the backdrop closes it, a tap inside the panel does not', async ({ page }) => {
    const reasons = await watch(page, 'plain');
    await tapOpen(page, 'plain');
    await page.getByTestId('plain__body').tap();
    await expect(page.getByTestId('plain')).toHaveBbState('open');
    await page.getByTestId('plain__backdrop').tap({ position: { x: 4, y: 4 } });
    await expectClosed(page, 'plain');
    expect(await reasons()).toEqual(['backdrop']);
  });

  test('a tap on the backdrop leaves a non-dismissible dialog open', async ({ page }) => {
    await tapOpen(page, 'sticky');
    await page.getByTestId('sticky__backdrop').tap({ position: { x: 4, y: 4 } });
    await frames(page);
    await expect(page.getByTestId('sticky')).toHaveBbState('open');
  });

  test('long content scrolls inside and the actions stay on screen', async ({ page }) => {
    await fill(page, 'plain');
    await tapOpen(page, 'plain');
    const body = page.getByTestId('plain__body');
    await expectOnScreen(page, page.getByTestId('plain__panel'));
    await expectOnScreen(page, page.getByTestId('plain__close'));
    await expectOnScreen(page, page.getByTestId('plain-confirm'));
    await flickUp(page, await center(body));
    await expect.poll(() => scrollTop(body)).toBeGreaterThan(0);
    await expectNoSidewaysScroll(page);
  });

  test.describe('the page behind stays still', () => {
    test.beforeEach(async ({ page }) => {
      await makePageTall(page);
      // Control: the same finger does scroll the page while nothing is open.
      const size = page.viewportSize() ?? { width: 0, height: 0 };
      await flickUp(page, { x: size.width / 2, y: size.height - 100 });
      await expect.poll(() => pageTop(page)).toBeGreaterThan(0);
      await rest(page);
    });

    test('under a finger on the backdrop', async ({ page }) => {
      await tapOpen(page, 'plain');
      const size = page.viewportSize() ?? { width: 0, height: 0 };
      await flickUp(page, { x: 6, y: size.height - 100 });
      expect(await pageTop(page)).toBe(0);
    });

    test('under a finger on a short panel', async ({ page }) => {
      await tapOpen(page, 'plain');
      await flickUp(page, await center(page.getByTestId('plain__body')));
      expect(await pageTop(page)).toBe(0);
    });

    test('when long content is already at its end', async ({ page }) => {
      await fill(page, 'plain');
      await tapOpen(page, 'plain');
      const body = page.getByTestId('plain__body');
      await body.evaluate((el) => el.scrollTo({ top: el.scrollHeight, behavior: 'instant' }));
      await flickUp(page, await center(body));
      expect(await pageTop(page)).toBe(0);
    });
  });
});

test.describe('bb-drawer on a phone', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/drawer.html');
    await wireOpeners(page, [...EDGES, 'sticky']);
  });

  for (const id of EDGES) {
    test(`${id}: a tap opens it, it fits the screen and a tap closes it`, async ({ page }) => {
      await expectNoSidewaysScroll(page);
      await tapOpen(page, id);
      await expectOnScreen(page, page.getByTestId(`${id}__panel`));
      await expectOnScreen(page, page.getByTestId(`${id}__close`));
      await expectTouchSize(page.getByTestId(`${id}__close`));
      await expectNoSidewaysScroll(page);
      await page.getByTestId(`${id}__close`).tap();
      await expectClosed(page, id);
    });

    test(`${id}: a tap on the backdrop closes it`, async ({ page }) => {
      const reasons = await watch(page, id);
      await tapOpen(page, id);
      // The corner farthest from the panel, so that it is surely outside of it.
      const size = page.viewportSize() ?? { width: 0, height: 0 };
      await page.touchscreen.tap(
        id === 'start' ? size.width - 4 : 4,
        id === 'top' ? size.height - 4 : 4,
      );
      await expectClosed(page, id);
      expect(await reasons()).toEqual(['backdrop']);
    });

    test(`${id}: a finger swipe towards its edge closes it`, async ({ page }) => {
      const reasons = await watch(page, id);
      await tapOpen(page, id);
      const header = page.getByTestId(`${id}__header`);
      const from = await center(header);
      // The top sheet's header is near the edge it leaves by: put the finger low on the header.
      const box = await header.boundingBox();
      if (id === 'top' && box) from.y = box.y + box.height - 2;
      const size = page.viewportSize() ?? { width: 0, height: 0 };
      const to = {
        end: { x: size.width - 2, y: from.y },
        start: { x: 2, y: from.y },
        top: { x: from.x, y: 2 },
        bottom: { x: from.x, y: size.height - 2 },
      }[id];
      await swipe(page, from, to);
      await expectClosed(page, id);
      expect(await reasons()).toEqual(['swipe']);
    });

    test(`${id}: a short slow swipe moves it back`, async ({ page }) => {
      const reasons = await watch(page, id);
      await tapOpen(page, id);
      const panel = page.getByTestId(`${id}__panel`);
      const rest = await panel.boundingBox();
      const from = await center(page.getByTestId(`${id}__header`));
      const by = {
        end: { x: 24, y: 0 },
        start: { x: -24, y: 0 },
        top: { x: 0, y: -16 },
        bottom: { x: 0, y: 16 },
      }[id];
      const began = await page.evaluate(() => performance.now());
      await swipe(
        page,
        from,
        { x: from.x + by.x, y: from.y + by.y },
        {
          hold: async () => {
            // The panel follows the finger, so the drag did register.
            await expect.poll(() => panel.boundingBox()).not.toEqual(rest);
            // Speed counts from touch to release: let enough time pass to make this a slow drag.
            await page.waitForFunction((since) => performance.now() - since > 600, began);
          },
        },
      );
      await waitForMotionIdle(page.getByTestId(id));
      await expect.poll(() => panel.boundingBox()).toEqual(rest);
      await expect(page.getByTestId(id)).toHaveBbState('open');
      expect(await reasons()).toEqual([]);
    });
  }

  test('a swipe on a non-dismissible drawer leaves it open', async ({ page }) => {
    const reasons = await watch(page, 'sticky');
    await tapOpen(page, 'sticky');
    const from = await center(page.getByTestId('sticky__header'));
    const size = page.viewportSize() ?? { width: 0, height: 0 };
    await swipe(page, from, { x: size.width - 2, y: from.y });
    await frames(page);
    await expect(page.getByTestId('sticky')).toHaveBbState('open');
    expect(await reasons()).toEqual([]);
  });

  for (const id of ['end', 'bottom'] as const) {
    test(`${id}: long content scrolls inside and the actions stay on screen`, async ({ page }) => {
      await fill(page, id);
      await tapOpen(page, id);
      const body = page.getByTestId(`${id}__body`);
      await expectOnScreen(page, page.getByTestId(`${id}__panel`));
      await expectOnScreen(page, page.getByTestId(`${id}__close`));
      if (id === 'end') await expectOnScreen(page, page.getByTestId('end-apply'));
      await flickUp(page, await center(body));
      await expect.poll(() => scrollTop(body)).toBeGreaterThan(0);
      await expect(page.getByTestId(id)).toHaveBbState('open');
      await expectNoSidewaysScroll(page);
    });

    test(`${id}: the page behind stays still under a finger`, async ({ page }) => {
      await makePageTall(page);
      const size = page.viewportSize() ?? { width: 0, height: 0 };
      // Control: the same finger does scroll the page while nothing is open.
      await flickUp(page, { x: size.width / 2, y: size.height - 100 });
      await expect.poll(() => pageTop(page)).toBeGreaterThan(0);
      await rest(page);

      await tapOpen(page, id);
      await flickUp(page, await center(page.getByTestId(`${id}__body`)));
      expect(await pageTop(page)).toBe(0);
    });
  }
});
