/**
 * E2E tests for bb-drawer on the playground fixture page `/pages/drawer.html`. What it shares with
 * bb-dialog (focus trap, close reasons) is covered there; here: edges, swipe, non-modal, Escape.
 */
import { test, type Page } from '@playwright/test';

import { expect, setMotion, waitForMotionIdle } from '../../packages/testing/src/main.js';

type Drawer = HTMLElement & { show(): void };

async function open(page: Page, id: string): Promise<void> {
  await page.getByTestId(`open-${id}`).focus();
  await page.getByTestId(id).evaluate((el) => (el as Drawer).show());
  await expect(page.getByTestId(id)).toHaveBbState('open');
  await waitForMotionIdle(page.getByTestId(id));
}

/** Records the reasons of the close requests of a drawer. */
async function watch(page: Page, id: string, prevent = false): Promise<() => Promise<string[]>> {
  const host = page.getByTestId(id);
  await host.evaluate((el, stop) => {
    el.addEventListener('bb-request-close', (event) => {
      const { reason } = (event as CustomEvent<{ reason: string }>).detail;
      el.dataset['reasons'] = `${el.dataset['reasons'] ?? ''} ${reason}`;
      if (stop) event.preventDefault();
    });
  }, prevent);
  return async () => ((await host.getAttribute('data-reasons')) ?? '').split(' ').filter(Boolean);
}

/** Drags the header with a finger. `rest` keeps it still before letting go, so speed is no factor. */
async function swipe(
  page: Page,
  id: string,
  by: { x?: number; y?: number },
  rest = 0,
): Promise<void> {
  await page.getByTestId(`${id}__header`).evaluate(
    async (header, { x, y, rest: pause }) => {
      const box = header.getBoundingClientRect();
      const from = { x: box.left + 40, y: box.top + box.height / 2 };
      const send = (type: string, share: number) =>
        header.dispatchEvent(
          new PointerEvent(type, {
            pointerId: 1,
            pointerType: 'touch',
            isPrimary: true,
            bubbles: true,
            clientX: from.x + x * share,
            clientY: from.y + y * share,
          }),
        );
      // Synthetic pointers cannot be captured.
      header.setPointerCapture = () => undefined;
      send('pointerdown', 0);
      for (const share of [0.25, 0.5, 0.75, 1]) {
        await new Promise((done) => requestAnimationFrame(done));
        send('pointermove', share);
      }
      if (pause) await new Promise((done) => setTimeout(done, pause));
      send('pointerup', 1);
    },
    { x: by.x ?? 0, y: by.y ?? 0, rest },
  );
}

const box = async (page: Page, part: string) => {
  const found = await page.getByTestId(part).boundingBox();
  if (!found) throw new Error(`${part} has no box`);
  return found;
};

test.describe('bb-drawer', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/drawer.html');
  });

  test('sits at the edge named by placement', async ({ page }) => {
    const view = page.viewportSize() ?? { width: 0, height: 0 };
    for (const id of ['end', 'start', 'top', 'bottom']) {
      await open(page, id);
      const panel = await box(page, `${id}__panel`);
      const gap = {
        start: panel.x,
        top: panel.y,
        end: view.width - panel.x - panel.width,
        bottom: view.height - panel.y - panel.height,
      };
      expect(gap[id as keyof typeof gap], id).toBeLessThan(20);
      expect(gap[id as keyof typeof gap], id).toBeGreaterThanOrEqual(0);
      const across = { end: 'start', start: 'end', top: 'bottom', bottom: 'top' } as const;
      expect(gap[across[id as keyof typeof across]], id).toBeGreaterThan(100);
      await page.keyboard.press('Escape');
      await expect(page.getByTestId(id)).toHaveBbState('closed');
    }
  });

  test('start and end swap sides in right-to-left text', async ({ page }) => {
    await page.evaluate(() => (document.documentElement.dir = 'rtl'));
    await open(page, 'end');
    expect((await box(page, 'end__panel')).x).toBeLessThan(20);
  });

  test('moves focus in and returns it to the opener', async ({ page }) => {
    await open(page, 'end');
    await expect(page.getByTestId('end__close')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('open-end')).toBeFocused();
  });

  test('a far swipe towards the edge closes it', async ({ page }) => {
    for (const [id, by] of [
      ['end', { x: 250 }],
      ['start', { x: -250 }],
      ['bottom', { y: 120 }],
      ['top', { y: -120 }],
    ] as const) {
      const reasons = await watch(page, id);
      await open(page, id);
      await swipe(page, id, by, 400);
      await expect(page.getByTestId(id)).toHaveBbState('closed');
      expect(await reasons()).toEqual(['swipe']);
    }
  });

  test('a short slow swipe or one away from the edge moves it back', async ({ page }) => {
    const reasons = await watch(page, 'end');
    await open(page, 'end');
    const before = await box(page, 'end__panel');
    await swipe(page, 'end', { x: 60 }, 400);
    await swipe(page, 'end', { x: -300 });
    await expect(page.getByTestId('end')).toHaveBbState('open');
    await expect.poll(async () => (await box(page, 'end__panel')).x).toBeCloseTo(before.x, 0);
    expect(await reasons()).toEqual([]);
  });

  test('a prevented swipe request moves the panel back', async ({ page }) => {
    const reasons = await watch(page, 'end', true);
    await open(page, 'end');
    const before = await box(page, 'end__panel');
    await swipe(page, 'end', { x: 300 });
    expect(await reasons()).toEqual(['swipe']);
    await expect(page.getByTestId('end')).toHaveBbState('open');
    await expect.poll(async () => (await box(page, 'end__panel')).x).toBeCloseTo(before.x, 0);
  });

  test('non-dismissible ignores Escape, the backdrop and swipes', async ({ page }) => {
    await open(page, 'sticky');
    await page.keyboard.press('Escape');
    await swipe(page, 'sticky', { x: 300 });
    await page.mouse.click(100, 300);
    await expect(page.getByTestId('sticky')).toHaveBbState('open');
    await expect(page.getByTestId('sticky__close')).toHaveCount(0);
  });

  test('non-modal: the page behind takes clicks, Escape closes from inside', async ({ page }) => {
    await open(page, 'modeless');
    await page
      .getByTestId('page-action')
      .evaluate((el) =>
        el.addEventListener('click', () => (document.body.dataset['clicked'] = 'yes')),
      );
    await page.getByTestId('page-action').click();
    await expect(page.locator('body')).toHaveAttribute('data-clicked', 'yes');
    await expect(page.getByTestId('modeless')).toHaveBbState('open');
    await page.getByTestId('modeless__close').focus();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('modeless')).toHaveBbState('closed');
  });
});

test('bb-drawer leaves the screen before bb-after-close', async ({ page, browserName }) => {
  // Firefox 159 and WebKit 27 do not run a transition on `display`, so there it closes at once.
  test.skip(browserName !== 'chromium', 'no exit transition in this engine');
  await page.goto('/pages/drawer.html');
  const host = page.getByTestId('end');
  await open(page, 'end');
  const left = host.evaluate(
    (el) =>
      new Promise<boolean>((done) => {
        const dialog = el.shadowRoot?.querySelector('dialog');
        const panel = el.shadowRoot?.querySelector('[part~="panel"]');
        let furthest = 0;
        const look = () => {
          const at = panel?.getBoundingClientRect();
          if (at?.width) furthest = Math.max(furthest, at.left);
          if (dialog?.checkVisibility()) requestAnimationFrame(look);
        };
        look();
        el.addEventListener('bb-after-close', () => done(furthest > innerWidth - 60));
      }),
  );
  await page.keyboard.press('Escape');
  expect(await left).toBe(true);
});

test('bb-drawer slides in from outside the screen', async ({ page }) => {
  await page.goto('/pages/drawer.html');
  for (const id of ['end', 'start', 'top', 'bottom']) {
    const outside = await page.getByTestId(id).evaluate(async (el) => {
      const drawer = el as Drawer & { updateComplete: Promise<unknown> };
      drawer.show();
      await drawer.updateComplete;
      const at = drawer.shadowRoot?.querySelector('[part~="panel"]')?.getBoundingClientRect();
      if (!at) return 0;
      return Math.max(-at.right, -at.bottom, at.left - innerWidth, at.top - innerHeight);
    });
    expect(outside, id).toBeGreaterThan(-20);
    await waitForMotionIdle(page.getByTestId(id));
    await page.keyboard.press('Escape');
    await expect(page.getByTestId(id)).toHaveBbState('closed');
    await waitForMotionIdle(page.getByTestId(id));
  }
});
