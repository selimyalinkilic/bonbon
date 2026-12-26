/**
 * Accessibility checks for bb-accordion: heading levels, the native disclosure state, and keyboard
 * order. Uses Playwright's ARIA snapshot and role locators; the axe scan lives in axe.spec.ts.
 */
import { test } from '@playwright/test';

import { accordionItem, expect, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-accordion accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/accordion.html');
  });

  test('each summary exposes its question as a heading of the configured level', async ({
    page,
  }) => {
    await expect(
      page.getByRole('heading', { level: 3, name: 'How long does delivery take?' }),
    ).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Level two' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 4, name: 'Level four' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 6, name: 'Level six' })).toBeVisible();
  });

  test('the disclosure state follows the item across open and close', async ({ page }) => {
    const item = accordionItem(page, 'returns');
    await expect(item.host).toHaveBbState('closed');
    await item.toggle();
    await expect(item.host).toHaveBbState('open');
    await item.toggle();
    await expect(item.host).toHaveBbState('closed');
  });

  test('a disabled summary is not in the tab order', async ({ page }) => {
    await expect(accordionItem(page, 'disabled').summary).toHaveAttribute('tabindex', '-1');
    await expect(accordionItem(page, 'tab-a').summary).not.toHaveAttribute('tabindex', '-1');
  });

  test('Tab reaches the enabled summaries in order and skips the disabled one', async ({
    page,
  }) => {
    await page.getByTestId('before-group').focus();
    await page.keyboard.press('Tab');
    await expect(accordionItem(page, 'tab-a').summary).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(accordionItem(page, 'tab-b').summary).toBeFocused();
  });

  test('a focused summary changes state with Enter', async ({ page }) => {
    const item = accordionItem(page, 'delivery');
    await item.summary.focus();
    await page.keyboard.press('Enter');
    await expect(item.host).toHaveBbState('open');
  });
});
