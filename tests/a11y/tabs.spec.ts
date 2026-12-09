/**
 * Accessibility checks for bb-tabs, bb-tab and bb-tab-panel: the tablist, tab and tabpanel roles,
 * the selected state, the tab-to-panel wiring, disabled tabs and the single tab stop. The axe-core
 * scan lives in axe.spec.ts; the key contract lives in e2e/tabs.spec.ts.
 */
import { test } from '@playwright/test';

import { expect, setMotion, tab, tabPanel } from '../../packages/testing/src/main.js';

test.describe('bb-tabs accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/tabs.html');
  });

  test('the inner list is a tablist with the orientation of the group', async ({ page }) => {
    await expect(page.getByTestId('tabs-auto__tablist')).toHaveAttribute('role', 'tablist');
    await expect(page.getByTestId('tabs-auto__tablist')).toHaveAttribute(
      'aria-orientation',
      'horizontal',
    );
    await expect(page.getByTestId('tabs-vertical__tablist')).toHaveAttribute(
      'aria-orientation',
      'vertical',
    );
  });

  test('each tab is a tab and only the selected one is selected', async ({ page }) => {
    await expect(tab(page, 'tab-overview').host).toHaveAttribute('role', 'tab');
    await expect(tab(page, 'tab-overview').host).toHaveAttribute('aria-selected', 'true');
    await expect(tab(page, 'tab-specs').host).toHaveAttribute('aria-selected', 'false');
    await expect(tab(page, 'tab-overview').host).toHaveAccessibleName('Genel bakış');
  });

  test('a tab controls the panel with its value and the panel is labelled by the tab', async ({
    page,
  }) => {
    const panelId = await tabPanel(page, 'panel-overview').host.getAttribute('id');
    expect(panelId).toBeTruthy();
    await expect(tab(page, 'tab-overview').host).toHaveAttribute('aria-controls', panelId!);
    await expect(tabPanel(page, 'panel-overview').host).toHaveAttribute('role', 'tabpanel');
    await expect(tabPanel(page, 'panel-overview').host).toHaveAccessibleName('Genel bakış');
  });

  test('a disabled tab is marked aria-disabled', async ({ page }) => {
    await expect(tab(page, 'tab-soon').host).toHaveAttribute('aria-disabled', 'true');
    await expect(tab(page, 'tab-specs').host).not.toHaveAttribute('aria-disabled', 'true');
  });

  test('only the selected tab is a tab stop', async ({ page }) => {
    await expect(tab(page, 'tab-overview').host).toHaveAttribute('tabindex', '0');
    await expect(tab(page, 'tab-specs').host).toHaveAttribute('tabindex', '-1');
  });

  test('a selected panel with plain text is a tab stop of its own', async ({ page }) => {
    await expect(tabPanel(page, 'panel-overview').host).toHaveAttribute('tabindex', '0');
    await tab(page, 'tab-reviews').host.click();
    await expect(tabPanel(page, 'panel-overview').host).toBeHidden();
    await expect(tabPanel(page, 'panel-reviews').host).not.toHaveAttribute('tabindex', '0');
  });
});
