/**
 * Accessibility checks for bb-tooltip: the description on the trigger, the tooltip role, the hidden
 * state while closed and the visible state while open. The axe-core scan lives in axe.spec.ts; the
 * key contract lives in e2e/tooltip.spec.ts.
 */
import { test } from '@playwright/test';

import { expect, setMotion, tooltip } from '../../packages/testing/src/main.js';

test.describe('bb-tooltip accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/tooltip.html');
  });

  test('the trigger keeps its own name and gets the tooltip text as its description', async ({
    page,
  }) => {
    const trigger = page.getByTestId('tip-trigger');
    await expect(trigger).toHaveAccessibleName('Shipping');
    await expect(trigger).toHaveAccessibleDescription('About shipping');
  });

  test('a rich content slot is the description of the trigger', async ({ page }) => {
    await expect(page.getByTestId('tip-rich-trigger')).toHaveAccessibleDescription(
      /within seven days/,
    );
  });

  test('the tooltip surface has role tooltip', async ({ page }) => {
    await expect(tooltip(page, 'tip-default').tooltip).toHaveAttribute('role', 'tooltip');
  });

  test('the tooltip is hidden while closed and visible while open', async ({ page }) => {
    const tip = tooltip(page, 'tip-default');
    await expect(tip.tooltip).toBeHidden();
    await page.getByTestId('tip-trigger').focus();
    await expect(tip.host).toHaveBbState('open');
    await expect(tip.tooltip).toBeVisible();
  });

  test('a disabled tooltip keeps the trigger name without a description popup', async ({
    page,
  }) => {
    await expect(page.getByTestId('tip-disabled-trigger')).toHaveAccessibleName('Disabled tooltip');
    await expect(tooltip(page, 'tip-disabled').tooltip).toBeHidden();
  });
});
