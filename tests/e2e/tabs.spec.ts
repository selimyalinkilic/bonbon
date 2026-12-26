/**
 * E2E tests for bb-tabs, bb-tab and bb-tab-panel on the fixture page `/pages/tabs.html`.
 *
 * - Locate only by `data-testid` and the `tab()` / `tabPanel()` / `tabs()` helpers.
 * - The WAI-ARIA tabs keyboard contract is data-driven, per activation mode and orientation.
 * - Disabled tabs get `dispatchEvent('click')` so the click reaches the component unfiltered.
 * - No fixed waits: assertions retry, and the indicator is checked with `toPass`.
 */
import { test, type Locator } from '@playwright/test';

import { expect, setMotion, tab, tabPanel } from '../../packages/testing/src/main.js';

/** Value of each automatic-activation tab, by test id. */
const AUTO_VALUE: Record<string, string> = {
  'tab-overview': 'overview',
  'tab-specs': 'specs',
  'tab-reviews': 'reviews',
};

interface KeyRow {
  key: string;
  from: string;
  to: string;
  /** The `data-value` of the group after the key. */
  valueAfter: string;
}

/** Automatic activation: arrows select, the disabled tab is skipped, Home and End jump. */
const AUTO_KEYS: KeyRow[] = [
  { key: 'ArrowRight', from: 'tab-specs', to: 'tab-reviews', valueAfter: 'reviews' },
  { key: 'ArrowLeft', from: 'tab-reviews', to: 'tab-specs', valueAfter: 'specs' },
  { key: 'ArrowLeft', from: 'tab-overview', to: 'tab-reviews', valueAfter: 'reviews' },
  { key: 'ArrowRight', from: 'tab-reviews', to: 'tab-overview', valueAfter: 'overview' },
  { key: 'End', from: 'tab-overview', to: 'tab-reviews', valueAfter: 'reviews' },
  { key: 'Home', from: 'tab-reviews', to: 'tab-overview', valueAfter: 'overview' },
];

/** Manual activation: arrows and Home/End only move focus; Enter and Space select. */
const MANUAL_KEYS: KeyRow[] = [
  { key: 'ArrowRight', from: 'tab-manual-1', to: 'tab-manual-2', valueAfter: 'manual-1' },
  { key: 'ArrowLeft', from: 'tab-manual-1', to: 'tab-manual-3', valueAfter: 'manual-1' },
  { key: 'End', from: 'tab-manual-1', to: 'tab-manual-3', valueAfter: 'manual-1' },
  { key: 'Home', from: 'tab-manual-3', to: 'tab-manual-1', valueAfter: 'manual-1' },
  { key: 'Enter', from: 'tab-manual-2', to: 'tab-manual-2', valueAfter: 'manual-2' },
  { key: 'Space', from: 'tab-manual-3', to: 'tab-manual-3', valueAfter: 'manual-3' },
];

/** Vertical: ArrowDown and ArrowUp move, ArrowRight is not a key for this orientation. */
const VERTICAL_KEYS: KeyRow[] = [
  { key: 'ArrowDown', from: 'tab-vertical-a', to: 'tab-vertical-b', valueAfter: 'vertical-b' },
  { key: 'ArrowUp', from: 'tab-vertical-b', to: 'tab-vertical-a', valueAfter: 'vertical-a' },
  { key: 'ArrowDown', from: 'tab-vertical-b', to: 'tab-vertical-a', valueAfter: 'vertical-a' },
  { key: 'ArrowRight', from: 'tab-vertical-a', to: 'tab-vertical-a', valueAfter: 'vertical-a' },
];

/** RTL: ArrowRight goes backward and ArrowLeft forward. */
const RTL_KEYS: KeyRow[] = [
  { key: 'ArrowRight', from: 'tab-first', to: 'tab-third', valueAfter: 'third' },
  { key: 'ArrowLeft', from: 'tab-first', to: 'tab-second', valueAfter: 'second' },
];

/**
 * Assert the indicator sits under `item` in the tablist. Horizontal: x and width; vertical: y and
 * height. Retries until layout settles.
 */
async function expectIndicatorOver(
  list: Locator,
  item: Locator,
  axis: 'x' | 'y',
  rtl = false,
): Promise<void> {
  await expect(async () => {
    const l = await list.boundingBox();
    const i = await item.boundingBox();
    if (!l || !i) throw new Error('not laid out yet');
    const vars = await list.evaluate((el) => ({
      x: el.style.getPropertyValue('--bb-indicator-x'),
      y: el.style.getPropertyValue('--bb-indicator-y'),
      w: el.style.getPropertyValue('--bb-indicator-w'),
      h: el.style.getPropertyValue('--bb-indicator-h'),
    }));
    if (axis === 'y') {
      expect(vars.y).toBe(`${Math.round(i.y - l.y)}px`);
      expect(vars.h).toBe(`${Math.round(i.height)}px`);
    } else {
      const x = rtl ? i.x + i.width - (l.x + l.width) : i.x - l.x;
      // Firefox measures the box a fraction apart from its rounded layout size.
      expect(Math.abs(parseFloat(vars.x) - x)).toBeLessThanOrEqual(1);
      expect(Math.abs(parseFloat(vars.w) - i.width)).toBeLessThanOrEqual(1);
    }
  }).toPass();
}

test.describe('bb-tabs', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/tabs.html');
  });

  test.describe('selection', () => {
    test('a click selects a tab and shows its panel', async ({ page }) => {
      await tab(page, 'tab-specs').host.click();
      await expect(page.getByTestId('tabs-auto')).toHaveAttribute('data-value', 'specs');
      await expect(tab(page, 'tab-specs').host).toHaveBbState('active');
      await expect(tabPanel(page, 'panel-specs').host).toBeVisible();
      await expect(tabPanel(page, 'panel-overview').host).toBeHidden();
    });

    test('a disabled tab cannot be selected', async ({ page }) => {
      await page.getByTestId('tab-soon').dispatchEvent('click');
      await expect(page.getByTestId('tabs-auto')).toHaveAttribute('data-value', 'overview');
      await expect(tab(page, 'tab-soon').host).toHaveAttribute('aria-disabled', 'true');
    });

    test('the initial value shows its panel and no other', async ({ page }) => {
      await expect(tabPanel(page, 'panel-overview').host).toBeVisible();
      await expect(tabPanel(page, 'panel-specs').host).toBeHidden();
    });
  });

  test.describe('keyboard, automatic activation', () => {
    for (const row of AUTO_KEYS) {
      test(`${row.key} from ${row.from} focuses and selects ${row.to}`, async ({ page }) => {
        await tab(page, row.from).host.focus();
        await page.keyboard.press(row.key);
        await expect(tab(page, row.to).host).toBeFocused();
        await expect(page.getByTestId('tabs-auto')).toHaveAttribute(
          'data-value',
          AUTO_VALUE[row.to]!,
        );
      });
    }

    test('Tab moves from the selected tab to its panel, then out of the group', async ({
      page,
    }) => {
      await page.getByTestId('tabs-before').focus();
      await page.keyboard.press('Tab');
      await expect(tab(page, 'tab-overview').host).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(tabPanel(page, 'panel-overview').host).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.getByTestId('tabs-after')).toBeFocused();
    });

    test('a panel with a focusable child is not a tab stop; its child is', async ({ page }) => {
      await tab(page, 'tab-reviews').host.click();
      await expect(tab(page, 'tab-reviews').host).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.getByTestId('reviews-more')).toBeFocused();
    });
  });

  test.describe('keyboard, manual activation', () => {
    for (const row of MANUAL_KEYS) {
      test(`${row.key} from ${row.from} leaves the value at ${row.valueAfter}`, async ({
        page,
      }) => {
        await tab(page, row.from).host.focus();
        await page.keyboard.press(row.key);
        await expect(tab(page, row.to).host).toBeFocused();
        await expect(page.getByTestId('tabs-manual')).toHaveAttribute('data-value', row.valueAfter);
      });
    }
  });

  test.describe('keyboard, vertical and RTL', () => {
    for (const row of VERTICAL_KEYS) {
      test(`vertical: ${row.key} from ${row.from} focuses ${row.to}`, async ({ page }) => {
        await tab(page, row.from).host.focus();
        await page.keyboard.press(row.key);
        await expect(tab(page, row.to).host).toBeFocused();
        await expect(page.getByTestId('tabs-vertical')).toHaveAttribute(
          'data-value',
          row.valueAfter,
        );
      });
    }

    for (const row of RTL_KEYS) {
      test(`RTL: ${row.key} from ${row.from} focuses ${row.to}`, async ({ page }) => {
        await tab(page, row.from).host.focus();
        await page.keyboard.press(row.key);
        await expect(tab(page, row.to).host).toBeFocused();
        await expect(page.getByTestId('tabs-rtl')).toHaveAttribute('data-value', row.valueAfter);
      });
    }
  });

  test.describe('roving tabindex', () => {
    test('only the selected tab is a tab stop', async ({ page }) => {
      await expect(tab(page, 'tab-overview').host).toHaveAttribute('tabindex', '0');
      await expect(tab(page, 'tab-specs').host).toHaveAttribute('tabindex', '-1');
      await expect(tab(page, 'tab-reviews').host).toHaveAttribute('tabindex', '-1');
    });
  });

  test.describe('indicator', () => {
    test('sits under the selected tab in the inline axis', async ({ page }) => {
      const list = page.getByTestId('tabs-auto__tablist');
      await expectIndicatorOver(list, page.getByTestId('tab-overview'), 'x');
      await tab(page, 'tab-reviews').host.click();
      await expectIndicatorOver(list, page.getByTestId('tab-reviews'), 'x');
    });

    test('sits under the selected tab in the block axis when vertical', async ({ page }) => {
      await tab(page, 'tab-vertical-b').host.click();
      await expectIndicatorOver(
        page.getByTestId('tabs-vertical__tablist'),
        page.getByTestId('tab-vertical-b'),
        'y',
      );
    });

    test('measures from the right edge in RTL', async ({ page }) => {
      await expectIndicatorOver(
        page.getByTestId('tabs-rtl__tablist'),
        page.getByTestId('tab-first'),
        'x',
        true,
      );
    });
  });
});
