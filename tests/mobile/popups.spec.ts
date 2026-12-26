/** bb-menu, bb-popover and bb-tooltip under a finger on a narrow screen. */
import { test, type Page } from '@playwright/test';

import { center, expectNoSidewaysScroll, expectOnScreen, swipe } from './helpers.js';
import { expect, setMotion, waitForMotionIdle } from '../../packages/testing/src/main.js';

const state = (page: Page, id: string, value: string) =>
  expect(page.getByTestId(id)).toHaveBbState(value);

async function open(page: Page, fixture: 'menu' | 'popover' | 'tooltip'): Promise<void> {
  await setMotion(page, 'reduced');
  await page.goto(`/pages/${fixture}.html`);
}

/** Pins the host to one side of the screen, so its trigger touches that edge. */
const pin = (page: Page, id: string, edge: 'left' | 'right') =>
  page.getByTestId(id).evaluate((el, side) => {
    Object.assign(el.style, { position: 'fixed', margin: '0', top: '200px', [side]: '0' });
  }, edge);

/** Records the values of `bb-choose` on a menu. */
const watch = (page: Page, id: string) =>
  page.getByTestId(id).evaluate((el) => {
    el.addEventListener('bb-choose', (event) => {
      el.dataset['chosen'] = (event as CustomEvent<{ value: string }>).detail.value;
    });
  });

test.describe('bb-menu on a phone', () => {
  test.beforeEach(async ({ page }) => {
    await open(page, 'menu');
  });

  test('a tap opens it without highlighting an item, a second tap closes it', async ({ page }) => {
    const trigger = page.getByTestId('file-trigger');
    await trigger.tap();
    await state(page, 'file', 'open');
    await expect(page.getByTestId('file__menu')).toBeFocused();
    await trigger.tap();
    await state(page, 'file', 'closed');
    await expect(page.getByTestId('file__menu')).toBeHidden();
    await trigger.tap();
    await state(page, 'file', 'open');
  });

  test('a tap on the page outside closes it', async ({ page }) => {
    await page.getByTestId('file-trigger').tap();
    await state(page, 'file', 'open');
    await page.getByRole('heading', { name: 'Menu', exact: true }).tap();
    await state(page, 'file', 'closed');
    await expect(page.getByTestId('file__menu')).toBeHidden();
  });

  test('a tap on an item chooses it and closes the menu', async ({ page }) => {
    await watch(page, 'file');
    await page.getByTestId('file-trigger').tap();
    await page.getByTestId('copy').tap();
    await expect(page.getByTestId('file')).toHaveAttribute('data-chosen', 'copy');
    await state(page, 'file', 'closed');
    await expect(page.getByTestId('file-trigger')).toBeFocused();
  });

  test('a tap on a disabled item chooses nothing', async ({ page }) => {
    await watch(page, 'file');
    await page.getByTestId('file-trigger').tap();
    await waitForMotionIdle(page.getByTestId('file'));
    const at = await center(page.getByTestId('move'));
    await page.touchscreen.tap(at.x, at.y);
    await state(page, 'file', 'open');
    await expect(page.getByTestId('file')).not.toHaveAttribute('data-chosen');
  });

  test('taps turn checkbox items on and off and keep the menu open', async ({ page }) => {
    await page.getByTestId('view-trigger').tap();
    await page.getByTestId('grid').tap();
    await page.getByTestId('rulers').tap();
    await state(page, 'grid', 'unchecked');
    await state(page, 'rulers', 'checked');
    await state(page, 'view', 'open');
  });

  test('every item is at least 24px tall under a finger', async ({ page }) => {
    for (const [menu, items] of [
      ['file', ['rename', 'copy', 'move', 'delete']],
      ['view', ['grid', 'rulers']],
    ] as const) {
      await page.getByTestId(`${menu}-trigger`).tap();
      await waitForMotionIdle(page.getByTestId(menu));
      for (const item of items) {
        const box = await page.getByTestId(item).boundingBox();
        expect(box?.height, item).toBeGreaterThanOrEqual(24);
      }
      await page.getByTestId(`${menu}-trigger`).tap();
      await state(page, menu, 'closed');
    }
  });

  for (const id of ['file', 'view'] as const) {
    for (const edge of ['left', 'right'] as const) {
      test(`the ${id} menu stays on screen with its trigger at the ${edge} edge`, async ({
        page,
      }) => {
        await pin(page, id, edge);
        await page.getByTestId(`${id}-trigger`).tap();
        await state(page, id, 'open');
        await waitForMotionIdle(page.getByTestId(id));
        await expectOnScreen(page, page.getByTestId(`${id}__menu`));
        await expectNoSidewaysScroll(page);
      });
    }
  }

  test('the menu near the bottom edge opens on screen', async ({ page }) => {
    await page.getByTestId('low-trigger').tap();
    await state(page, 'low', 'open');
    await waitForMotionIdle(page.getByTestId('low'));
    await expectOnScreen(page, page.getByTestId('low__menu'));
    await expectNoSidewaysScroll(page);
  });

  test('a finger scrolls a long menu without choosing or closing', async ({ page }) => {
    await page.getByTestId('file').evaluate((el) => {
      for (let i = 0; i < 40; i += 1) {
        const item = document.createElement('bb-menu-item');
        item.textContent = `Extra ${i}`;
        el.append(item);
      }
    });
    await watch(page, 'file');
    await page.getByTestId('file-trigger').tap();
    await waitForMotionIdle(page.getByTestId('file'));
    const list = page.getByTestId('file__menu');
    const from = await center(list);
    const pageTop = await page.evaluate(() => scrollY);
    await swipe(page, from, { x: from.x, y: from.y - 120 });
    await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    await state(page, 'file', 'open');
    await expect(page.getByTestId('file')).not.toHaveAttribute('data-chosen');
    expect(await page.evaluate(() => scrollY)).toBe(pageTop);
  });
});

test.describe('bb-popover on a phone', () => {
  test.beforeEach(async ({ page }) => {
    await open(page, 'popover');
  });

  test('a tap opens it, a second tap closes it', async ({ page }) => {
    const trigger = page.getByTestId('view-trigger');
    await trigger.tap();
    await state(page, 'view', 'open');
    await trigger.tap();
    await state(page, 'view', 'closed');
    await expect(page.getByTestId('view__popover')).toBeHidden();
    await trigger.tap();
    await state(page, 'view', 'open');
  });

  test('a tap inside keeps it open, one on the page outside closes it', async ({ page }) => {
    await page.getByTestId('view-trigger').tap();
    await page.getByTestId('weekends').tap();
    await state(page, 'weekends', 'on');
    await state(page, 'view', 'open');
    await page.getByRole('heading', { name: 'Popover', exact: true }).tap();
    await state(page, 'view', 'closed');
    await expect(page.getByTestId('view__popover')).toBeHidden();
  });

  test('a menu inside is used by tap without closing the popover', async ({ page }) => {
    await watch(page, 'more');
    await page.getByTestId('view-trigger').tap();
    await page.getByTestId('more-trigger').tap();
    await state(page, 'more', 'open');
    await waitForMotionIdle(page.getByTestId('more'));
    await expectOnScreen(page, page.getByTestId('more__menu'));
    await page.getByTestId('reset').tap();
    await expect(page.getByTestId('more')).toHaveAttribute('data-chosen', 'reset');
    await state(page, 'more', 'closed');
    await state(page, 'view', 'open');
  });

  test('a tap on the trigger puts the focus in an autofocus field', async ({ page }) => {
    await page.getByTestId('rename-trigger').tap();
    await state(page, 'rename', 'open');
    await expect(page.getByTestId('name')).toBeFocused();
  });

  for (const id of ['view', 'rename', 'about'] as const) {
    for (const edge of ['left', 'right'] as const) {
      test(`the ${id} popover stays on screen with its trigger at the ${edge} edge`, async ({
        page,
      }) => {
        await pin(page, id, edge);
        await page.getByTestId(`${id}-trigger`).tap();
        await state(page, id, 'open');
        await waitForMotionIdle(page.getByTestId(id));
        await expectOnScreen(page, page.getByTestId(`${id}__popover`));
        await expectNoSidewaysScroll(page);
      });
    }
  }
});

test.describe('bb-tooltip on a phone', () => {
  test('a tap works the trigger and shows no tooltip', async ({ page }) => {
    await page.clock.install();
    await open(page, 'tooltip');
    const trigger = page.getByTestId('tip-trigger');
    await trigger.evaluate((el) =>
      el.addEventListener('click', () => {
        el.dataset['tapped'] = '';
      }),
    );
    await trigger.tap();
    await expect(trigger).toHaveAttribute('data-tapped');
    // Well past the 300ms show delay, on the page's own clock.
    await page.clock.runFor(2000);
    await state(page, 'tip-default', 'closed');
    await expect(page.getByTestId('tip-default__tooltip')).toBeHidden();
  });

  test('one shown for keyboard focus closes on a tap elsewhere', async ({ page }) => {
    await open(page, 'tooltip');
    await page.getByTestId('tip-before').focus();
    await page.keyboard.press('Tab');
    await state(page, 'tip-default', 'open');
    await page.getByTestId('tip-after').tap();
    await state(page, 'tip-default', 'closed');
  });

  for (const edge of ['left', 'right'] as const) {
    for (const id of ['tip-default', 'tip-right', 'tip-rich'] as const) {
      test(`${id} opened by script stays on screen at the ${edge} edge`, async ({ page }) => {
        await open(page, 'tooltip');
        await pin(page, id, edge);
        await page.getByTestId(id).evaluate((el) => el.setAttribute('open', ''));
        await state(page, id, 'open');
        await waitForMotionIdle(page.getByTestId(id));
        const tip = page.getByTestId(`${id}__tooltip`);
        await expect(tip).toBeVisible();
        // The shift that keeps it on screen lands a frame after it opens.
        await expect(async () => expectOnScreen(page, tip)).toPass();
        await expectNoSidewaysScroll(page);
      });
    }
  }
});
