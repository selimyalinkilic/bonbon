/**
 * E2E tests for bb-accordion and bb-accordion-item on the fixture page `/pages/accordion.html`.
 *
 * - Locate only by `data-testid`, role or the `accordionItem()` helper, never CSS or shadow internals.
 * - No fixed waits: assertions retry, and motion is settled with `waitForMotionIdle`.
 */
import { test } from '@playwright/test';

import {
  accordionItem,
  expect,
  setMotion,
  waitForMotionIdle,
} from '../../packages/testing/src/main.js';

test.describe('bb-accordion', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/accordion.html');
  });

  test.describe('toggling', () => {
    test('clicking the summary opens the item and shows its content', async ({ page }) => {
      const item = accordionItem(page, 'delivery');
      await expect(item.host).toHaveBbState('closed');
      await item.toggle();
      await expect(item.host).toHaveBbState('open');
      await waitForMotionIdle(item.host);
      await expect(item.content).toBeVisible();
      await expect(item.content).toContainText('iş günlerinde');
    });

    test('a second click closes the item again', async ({ page }) => {
      const item = accordionItem(page, 'delivery');
      await item.toggle();
      await expect(item.host).toHaveBbState('open');
      await item.toggle();
      await expect(item.host).toHaveBbState('closed');
      await waitForMotionIdle(item.host);
      await expect(item.content).toBeHidden();
    });

    test('a disabled item does not open on click', async ({ page }) => {
      const item = accordionItem(page, 'disabled');
      await item.toggle();
      await expect(item.host).toHaveBbState('closed');
      await expect(item.summary).toHaveAttribute('aria-disabled', 'true');
    });
  });

  test.describe('keyboard', () => {
    test('Enter on a focused summary toggles the item', async ({ page }) => {
      const item = accordionItem(page, 'returns');
      await item.summary.focus();
      await page.keyboard.press('Enter');
      await expect(item.host).toHaveBbState('open');
    });

    test('Space on a focused summary toggles the item', async ({ page }) => {
      const item = accordionItem(page, 'returns');
      await item.summary.focus();
      await page.keyboard.press('Space');
      await expect(item.host).toHaveBbState('open');
    });

    test('Tab moves from one summary to the next and skips a disabled item', async ({ page }) => {
      await page.getByTestId('before-group').focus();
      await page.keyboard.press('Tab');
      await expect(accordionItem(page, 'tab-a').summary).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(accordionItem(page, 'tab-b').summary).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.getByTestId('after-group')).toBeFocused();
    });
  });

  test.describe('exclusive group', () => {
    test('opening an item closes the other open item', async ({ page }) => {
      const first = accordionItem(page, 'ex-a');
      const second = accordionItem(page, 'ex-b');
      await expect(first.host).toHaveBbState('open');
      await second.toggle();
      await expect(second.host).toHaveBbState('open');
      await expect(first.host).toHaveBbState('closed');
      await expect(accordionItem(page, 'ex-c').host).toHaveBbState('closed');
    });

    test('a group that is not exclusive keeps earlier items open', async ({ page }) => {
      const first = accordionItem(page, 'delivery');
      const second = accordionItem(page, 'returns');
      await first.toggle();
      await second.toggle();
      await expect(first.host).toHaveBbState('open');
      await expect(second.host).toHaveBbState('open');
    });

    test('an exclusive group that starts with two open items keeps only the first', async ({
      page,
    }) => {
      await expect(accordionItem(page, 'init-a').host).toHaveBbState('open');
      await expect(accordionItem(page, 'init-b').host).toHaveBbState('closed');
    });
  });

  test.describe('heading level', () => {
    test('each item renders a native heading of its level', async ({ page }) => {
      await expect(accordionItem(page, 'level-2').heading).toHaveJSProperty('tagName', 'H2');
      await expect(accordionItem(page, 'level-4').heading).toHaveJSProperty('tagName', 'H4');
      await expect(accordionItem(page, 'level-6').heading).toHaveJSProperty('tagName', 'H6');
    });
  });

  test('opening works without relying on interpolate-size', async ({ page }) => {
    // The accordion styles do not use interpolate-size, so the native open path is the only one;
    // this checks that it works on its own.
    const item = accordionItem(page, 'delivery');
    await item.toggle();
    await expect(item.host).toHaveBbState('open');
    await expect(item.details).toHaveAttribute('open', '');
  });
});
