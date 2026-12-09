/**
 * E2E tests for bb-tooltip on the fixture page `/pages/tooltip.html`.
 *
 * - Locate only by `data-testid` and the `tooltip()` helper; parts are `${testid}__${part}`.
 * - Hover and focus open it, Escape and leaving close it; focus never moves into it.
 * - The JS placement fallback is forced by stubbing `CSS.supports` before the page loads.
 * - No fixed waits: state changes are asserted with retrying matchers.
 */
import { test } from '@playwright/test';

import { expect, setMotion, tooltip } from '../../packages/testing/src/main.js';

test.describe('bb-tooltip', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/tooltip.html');
  });

  test.describe('hover and focus', () => {
    test('hovering the trigger opens the tooltip and leaving it closes the tooltip', async ({
      page,
    }) => {
      const tip = tooltip(page, 'tip-default');
      await tip.hover();
      await expect(tip.host).toHaveBbState('open');
      await expect(tip.tooltip).toBeVisible();
      await page.getByTestId('tip-before').hover();
      await expect(tip.host).toHaveBbState('closed');
    });

    test('focusing the trigger opens the tooltip and moving focus away closes it', async ({
      page,
    }) => {
      const tip = tooltip(page, 'tip-default');
      await page.getByTestId('tip-trigger').focus();
      await expect(tip.host).toHaveBbState('open');
      await page.getByTestId('tip-after').focus();
      await expect(tip.host).toHaveBbState('closed');
    });

    test('a rich content slot is shown when the tooltip opens', async ({ page }) => {
      await page.getByTestId('tip-rich-trigger').focus();
      await expect(tooltip(page, 'tip-rich').host).toHaveBbState('open');
      await expect(page.getByTestId('tip-rich-content')).toBeVisible();
    });

    test('a disabled tooltip never opens', async ({ page }) => {
      const tip = tooltip(page, 'tip-disabled');
      await page.getByTestId('tip-disabled-trigger').focus();
      await expect(tip.host).toHaveBbState('closed');
      await expect(tip.host).not.toHaveBbState('open');
    });
  });

  test.describe('keyboard', () => {
    test('Escape closes the tooltip and focus stays on the trigger', async ({ page }) => {
      const tip = tooltip(page, 'tip-default');
      await page.getByTestId('tip-trigger').focus();
      await expect(tip.host).toHaveBbState('open');
      await page.keyboard.press('Escape');
      await expect(tip.host).toHaveBbState('closed');
      await expect(page.getByTestId('tip-trigger')).toBeFocused();
    });

    test('Tab leaves the trigger for the next control and the tooltip is not a focus stop', async ({
      page,
    }) => {
      const tip = tooltip(page, 'tip-default');
      await page.getByTestId('tip-trigger').focus();
      await expect(tip.host).toHaveBbState('open');
      await page.keyboard.press('Tab');
      await expect(page.getByTestId('tip-after')).toBeFocused();
      await expect(tip.host).toHaveBbState('closed');
    });
  });

  test.describe('placement', () => {
    test('a right placement opens on the right side', async ({ page }) => {
      const tip = tooltip(page, 'tip-right');
      await tip.hover();
      await expect(tip.host).toHaveBbState('open');
      await expect(tip.host).toHaveAttribute('data-side', 'right');
    });

    test('a top placement flips to the bottom near the top edge of the viewport', async ({
      page,
    }) => {
      const tip = tooltip(page, 'tip-edge');
      await tip.hover();
      await expect(tip.host).toHaveBbState('open');
      await expect(tip.host).toHaveAttribute('data-side', 'bottom');
    });

    test('native positioning is used when anchor positioning is supported', async ({ page }) => {
      const supported = await page.evaluate(() => CSS.supports('anchor-name', '--bb-a'));
      test.skip(!supported, 'needs CSS anchor positioning');
      await expect(tooltip(page, 'tip-default').host).not.toHaveAttribute('data-anchor', 'js');
    });
  });

  test.describe('JS fallback (no anchor positioning)', () => {
    test.beforeEach(async ({ page }) => {
      // Report no anchor positioning support before the page scripts run.
      await page.addInitScript(() => {
        const supports = CSS.supports.bind(CSS);
        CSS.supports = ((...args: unknown[]) =>
          args[0] === 'anchor-name'
            ? false
            : supports(...(args as [string, string]))) as typeof CSS.supports;
      });
      await page.reload();
    });

    test('the host is marked for the fallback path', async ({ page }) => {
      await expect(tooltip(page, 'tip-default').host).toHaveAttribute('data-anchor', 'js');
    });

    test('the fallback opens the tooltip and flips it near the top edge', async ({ page }) => {
      const tip = tooltip(page, 'tip-edge');
      await tip.hover();
      await expect(tip.host).toHaveBbState('open');
      await expect(tip.host).toHaveAttribute('data-positioned', '');
      await expect(tip.host).toHaveAttribute('data-side', 'bottom');
    });

    test('the fallback still closes on Escape', async ({ page }) => {
      const tip = tooltip(page, 'tip-default');
      await page.getByTestId('tip-trigger').focus();
      await expect(tip.host).toHaveBbState('open');
      await page.keyboard.press('Escape');
      await expect(tip.host).toHaveBbState('closed');
    });
  });
});
