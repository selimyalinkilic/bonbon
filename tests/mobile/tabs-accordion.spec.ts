/** bb-tabs and bb-accordion under a finger. */
import { test, type Locator, type Page } from '@playwright/test';

import { center, expectNoSidewaysScroll, expectOnScreen, swipe } from './helpers.js';
import {
  accordionItem,
  expect,
  setMotion,
  tab,
  tabPanel,
  waitForMotionIdle,
} from '../../packages/testing/src/main.js';

/** WCAG 2.2 target size (minimum), in CSS pixels. */
const MIN_TARGET = 24;

async function expectTouchTarget(target: Locator): Promise<void> {
  const box = await target.boundingBox();
  if (!box) throw new Error('expectTouchTarget: the element has no box');
  expect(box.width, 'target width').toBeGreaterThanOrEqual(MIN_TARGET);
  expect(box.height, 'target height').toBeGreaterThanOrEqual(MIN_TARGET);
}

/** The painted pill covers the tab, within a pixel of rounding. */
async function expectPillUnder(page: Page, group: string, item: string): Promise<void> {
  await waitForMotionIdle(page.getByTestId(group));
  await expect(async () => {
    const pill = await page.getByTestId(`${group}__indicator`).boundingBox();
    const box = await page.getByTestId(item).boundingBox();
    if (!pill || !box) throw new Error('not laid out yet');
    for (const side of ['x', 'y', 'width', 'height'] as const) {
      expect(Math.abs(pill[side] - box[side]), side).toBeLessThanOrEqual(1);
    }
  }).toPass();
}

/** Append tabs with panels to the first group, so the strip is wider than any phone. */
async function addTabs(page: Page, count: number): Promise<void> {
  await page.getByTestId('tabs-auto').evaluate((group, total) => {
    for (let i = 1; i <= total; i++) {
      const added = document.createElement('bb-tab');
      added.setAttribute('value', `extra-${i}`);
      added.setAttribute('data-testid', `tab-extra-${i}`);
      added.textContent = `Extra section ${i}`;
      const panel = document.createElement('bb-tab-panel');
      panel.setAttribute('value', `extra-${i}`);
      panel.setAttribute('data-testid', `panel-extra-${i}`);
      panel.textContent = `Extra content ${i}`;
      group.append(added, panel);
    }
  }, count);
  // The group has wired the last tab to its panel.
  await expect(page.getByTestId(`tab-extra-${count}`)).toHaveAttribute('aria-controls', /.+/);
}

test.describe('bb-tabs on a phone', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/tabs.html');
  });

  test('fits the screen', async ({ page }) => {
    await expectNoSidewaysScroll(page);
  });

  test('a tap selects a tab, shows its panel and brings the pill under it', async ({ page }) => {
    await expectPillUnder(page, 'tabs-auto', 'tab-overview');
    for (const name of ['specs', 'reviews', 'overview']) {
      await tab(page, `tab-${name}`).host.tap();
      await expect(page.getByTestId('tabs-auto')).toHaveAttribute('data-value', name);
      await expect(tabPanel(page, `panel-${name}`).host).toBeVisible();
      await expectPillUnder(page, 'tabs-auto', `tab-${name}`);
    }
    await expect(tabPanel(page, 'panel-specs').host).toBeHidden();
  });

  test('one tap is enough with manual activation', async ({ page }) => {
    await tab(page, 'tab-manual-3').host.tap();
    await expect(page.getByTestId('tabs-manual')).toHaveAttribute('data-value', 'manual-3');
    await expect(tabPanel(page, 'panel-manual-3').host).toBeVisible();
    await expectPillUnder(page, 'tabs-manual', 'tab-manual-3');
  });

  test('a tap works in vertical and right-to-left groups', async ({ page }) => {
    await tab(page, 'tab-vertical-b').host.tap();
    await expect(tabPanel(page, 'panel-vertical-b').host).toBeVisible();
    await expectPillUnder(page, 'tabs-vertical', 'tab-vertical-b');

    await tab(page, 'tab-third').host.tap();
    await expect(tabPanel(page, 'panel-third').host).toBeVisible();
    await expectPillUnder(page, 'tabs-rtl', 'tab-third');
  });

  test('every tab is a large enough touch target', async ({ page }) => {
    const all = await page.locator('bb-tab').all();
    expect(all.length).toBeGreaterThan(0);
    for (const item of all) await expectTouchTarget(item);
  });

  test('more tabs than fit do not make the page scroll sideways', async ({ page }) => {
    await addTabs(page, 8);
    await expectNoSidewaysScroll(page);
  });

  test('a finger swipe along a long strip reaches the last tab, and a tap selects it', async ({
    page,
  }) => {
    await addTabs(page, 8);
    const last = page.getByTestId('tab-extra-8');
    const width = page.viewportSize()!.width;
    // Swipe along the strip itself, at the height of its first tab.
    const { y } = await center(page.getByTestId('tab-overview'));
    for (let i = 0; i < 4; i++) {
      await swipe(page, { x: width - 30, y }, { x: 30, y });
    }
    await expect(async () => {
      await expectOnScreen(page, last);
    }).toPass({ timeout: 3000 });
    // The strip moved, not the page.
    expect(await page.evaluate(() => window.visualViewport!.pageLeft)).toBe(0);

    await last.tap();
    await expect(page.getByTestId('tabs-auto')).toHaveAttribute('data-value', 'extra-8');
    await expect(tabPanel(page, 'panel-extra-8').host).toBeVisible();
    await expectPillUnder(page, 'tabs-auto', 'tab-extra-8');
  });
});

test.describe('bb-accordion on a phone', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/accordion.html');
  });

  test('fits the screen, closed and open', async ({ page }) => {
    await expectNoSidewaysScroll(page);
    const item = accordionItem(page, 'delivery');
    await item.summary.tap();
    await expect(item.host).toHaveBbState('open');
    await waitForMotionIdle(item.host);
    await expectNoSidewaysScroll(page);
  });

  test('a tap opens an item and a second tap closes it', async ({ page }) => {
    const item = accordionItem(page, 'delivery');
    await item.summary.tap();
    await expect(item.host).toHaveBbState('open');
    await waitForMotionIdle(item.host);
    await expect(item.content).toBeVisible();
    await item.summary.tap();
    await expect(item.host).toHaveBbState('closed');
    await waitForMotionIdle(item.host);
    await expect(item.content).toBeHidden();
  });

  test('a tap on the plus icon toggles too', async ({ page }) => {
    const item = accordionItem(page, 'returns');
    await item.indicator.tap();
    await expect(item.host).toHaveBbState('open');
    await item.indicator.tap();
    await expect(item.host).toHaveBbState('closed');
  });

  test('a tap in an exclusive group moves the open item', async ({ page }) => {
    const second = accordionItem(page, 'ex-b');
    await second.summary.tap();
    await expect(second.host).toHaveBbState('open');
    await expect(accordionItem(page, 'ex-a').host).toHaveBbState('closed');
  });

  test('every summary is a large enough touch target', async ({ page }) => {
    const all = await page.locator('bb-accordion-item summary').all();
    expect(all.length).toBeGreaterThan(0);
    for (const summary of all) await expectTouchTarget(summary);
  });

  for (const { id, state } of [
    { id: 'delivery', state: 'closed' },
    { id: 'ex-a', state: 'open' },
  ] as const) {
    test(`a swipe from the summary of an item that is ${state} scrolls without toggling it`, async ({
      page,
    }) => {
      // Room to scroll, whatever the height of the phone.
      await page.evaluate(() => (document.body.style.paddingBlockEnd = '100vh'));
      const item = accordionItem(page, id);
      const from = await center(item.summary);
      const top = await page.evaluate(() => scrollY);
      await swipe(page, from, { x: from.x, y: from.y - 200 });
      await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(top + 50);
      await waitForMotionIdle(item.host);
      await expect(item.host).toHaveBbState(state);
    });
  }
});
