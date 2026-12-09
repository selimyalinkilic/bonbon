/**
 * E2E tests for bb-segmented and bb-segment on the fixture page `/pages/segmented.html`.
 *
 * - Locate only by `data-testid` and the `segmented()` / `segment()` helpers, never CSS or shadow internals.
 * - The WAI-ARIA radio group keyboard contract is data-driven: one row per key and start segment.
 * - Disabled segments get `dispatchEvent('click')`, so the click reaches the component without
 *   Playwright waiting for actionability on a disabled element.
 * - No fixed waits: assertions retry, and the indicator is checked with `toPass`.
 */
import { test, type Locator } from '@playwright/test';

import { expect, segment, segmented, setMotion } from '../../packages/testing/src/main.js';

/** Value of each default-group segment, by test id. */
const DEFAULT_VALUE: Record<string, string> = {
  'seg-day': 'day',
  'seg-week': 'week',
  'seg-month': 'month',
  'seg-year': 'year',
  'seg-all': 'all',
};

/** Arrow, Home and End on the default group (five options, LTR). */
const DEFAULT_KEYS: { key: string; from: string; to: string }[] = [
  { key: 'ArrowRight', from: 'seg-week', to: 'seg-month' },
  { key: 'ArrowLeft', from: 'seg-week', to: 'seg-day' },
  { key: 'ArrowDown', from: 'seg-week', to: 'seg-month' },
  { key: 'ArrowUp', from: 'seg-week', to: 'seg-day' },
  { key: 'ArrowRight', from: 'seg-all', to: 'seg-day' },
  { key: 'ArrowLeft', from: 'seg-day', to: 'seg-all' },
  { key: 'Home', from: 'seg-month', to: 'seg-day' },
  { key: 'End', from: 'seg-month', to: 'seg-all' },
];

/** The same contract in RTL: ArrowRight goes backward, ArrowLeft forward. */
const RTL_KEYS: { key: string; from: string; to: string }[] = [
  { key: 'ArrowRight', from: 'seg-rtl-b', to: 'seg-rtl-a' },
  { key: 'ArrowLeft', from: 'seg-rtl-b', to: 'seg-rtl-c' },
  { key: 'ArrowRight', from: 'seg-rtl-a', to: 'seg-rtl-c' },
  { key: 'ArrowLeft', from: 'seg-rtl-c', to: 'seg-rtl-a' },
];

/**
 * Assert the indicator sits under `item` in the group's base: the variables the component writes
 * match the live boxes. Retries until layout settles, so no sleep is needed.
 */
async function expectIndicatorOver(base: Locator, item: Locator, rtl = false): Promise<void> {
  await expect(async () => {
    const b = await base.boundingBox();
    const i = await item.boundingBox();
    if (!b || !i) throw new Error('not laid out yet');
    const x = rtl ? i.x + i.width - (b.x + b.width) : i.x - b.x;
    const vars = await base.evaluate((el) => ({
      x: el.style.getPropertyValue('--bb-indicator-x'),
      w: el.style.getPropertyValue('--bb-indicator-w'),
    }));
    expect(vars.x).toBe(`${Math.round(x)}px`);
    expect(vars.w).toBe(`${Math.round(i.width)}px`);
  }).toPass();
}

test.describe('bb-segmented', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/segmented.html');
  });

  test.describe('selection', () => {
    test('a click selects a segment and clears the previous one', async ({ page }) => {
      const group = segmented(page, 'seg-default');
      expect(await group.value()).toBe('week');
      await segment(page, 'seg-year').select();
      await expect(page.getByTestId('seg-default')).toHaveAttribute('data-value', 'year');
      await expect(segment(page, 'seg-year').host).toHaveBbState('active');
      await expect(segment(page, 'seg-week').host).toHaveBbState('inactive');
    });

    test('a disabled segment cannot be selected', async ({ page }) => {
      await page.getByTestId('seg-transfer').dispatchEvent('click');
      expect(await segmented(page, 'seg-partly').value()).toBe('card');
    });

    test('a disabled group keeps its value on click', async ({ page }) => {
      await page.getByTestId('seg-cargo').dispatchEvent('click');
      expect(await segmented(page, 'seg-group-disabled').value()).toBe('cargo');
    });
  });

  test.describe('keyboard', () => {
    for (const row of DEFAULT_KEYS) {
      test(`${row.key} from ${row.from} focuses and selects ${row.to}`, async ({ page }) => {
        await segment(page, row.from).host.focus();
        await page.keyboard.press(row.key);
        await expect(segment(page, row.to).host).toBeFocused();
        await expect(page.getByTestId('seg-default')).toHaveAttribute(
          'data-value',
          DEFAULT_VALUE[row.to]!,
        );
      });
    }

    for (const row of RTL_KEYS) {
      test(`RTL: ${row.key} from ${row.from} focuses and selects ${row.to}`, async ({ page }) => {
        await segment(page, row.from).host.focus();
        await page.keyboard.press(row.key);
        await expect(segment(page, row.to).host).toBeFocused();
        await expect(page.getByTestId('seg-rtl')).toHaveAttribute('data-value', row.to.slice(-1));
      });
    }

    test('Space selects the focused segment', async ({ page }) => {
      await segment(page, 'seg-all').host.focus();
      await page.keyboard.press('Space');
      await expect(page.getByTestId('seg-default')).toHaveAttribute('data-value', 'all');
    });

    test('a disabled segment is skipped by the arrow keys', async ({ page }) => {
      await segment(page, 'seg-card').host.focus();
      await page.keyboard.press('ArrowRight');
      await expect(segment(page, 'seg-cash').host).toBeFocused();
      await expect(page.getByTestId('seg-partly')).toHaveAttribute('data-value', 'cash');
    });

    test('Tab enters the group on the selected segment and leaves in one stop', async ({
      page,
    }) => {
      await page.getByTestId('seg-before').focus();
      await page.keyboard.press('Tab');
      await expect(segment(page, 'seg-week').host).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.getByTestId('seg-after')).toBeFocused();
    });

    test('Shift+Tab from after the group returns to the selected segment', async ({ page }) => {
      await page.getByTestId('seg-after').focus();
      await page.keyboard.press('Shift+Tab');
      await expect(segment(page, 'seg-week').host).toBeFocused();
    });
  });

  test.describe('indicator', () => {
    test('sits under the selected segment of five options', async ({ page }) => {
      const base = page.getByTestId('seg-default__base');
      await expectIndicatorOver(base, page.getByTestId('seg-week'));
      await segment(page, 'seg-all').select();
      await expectIndicatorOver(base, page.getByTestId('seg-all'));
    });

    test('measures from the right edge in RTL', async ({ page }) => {
      await expectIndicatorOver(
        page.getByTestId('seg-rtl__base'),
        page.getByTestId('seg-rtl-b'),
        true,
      );
    });

    test('re-measures after the selected label grows', async ({ page }) => {
      await segment(page, 'seg-resize-b').select();
      await expectIndicatorOver(
        page.getByTestId('seg-resize__base'),
        page.getByTestId('seg-resize-b'),
      );
      await page.getByTestId('seg-grow').click();
      await expectIndicatorOver(
        page.getByTestId('seg-resize__base'),
        page.getByTestId('seg-resize-b'),
      );
    });
  });

  test.describe('form', () => {
    test('submit sends the selected value under the group name', async ({ page }) => {
      await segment(page, 'seg-form-yearly').select();
      await page.getByTestId('seg-submit').click();
      await expect(page.getByTestId('seg-result')).toContainText('"plan":"yearly"');
    });

    test('reset restores the initial value', async ({ page }) => {
      await segment(page, 'seg-form-yearly').select();
      await page.getByTestId('seg-reset').click();
      await expect(page.getByTestId('seg-form-field')).toHaveAttribute('data-value', 'monthly');
    });
  });
});
