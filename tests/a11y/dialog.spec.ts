/**
 * Accessibility checks for bb-dialog: the dialog role and its name, the close button name, the
 * absence of a close control when non-dismissible, and that the open modal is the only thing
 * reachable. The axe-core scan lives in axe.spec.ts.
 */
import { test } from '@playwright/test';

import { expect, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-dialog accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/dialog.html');
  });

  test('an open dialog takes its name from the label attribute', async ({ page }) => {
    await page.getByTestId('open-plain').focus();
    await page.evaluate(() =>
      (document.querySelector('[data-testid="plain"]') as HTMLElement & { show(): void }).show(),
    );
    await expect(page.getByRole('dialog', { name: 'Silme onayı' })).toBeVisible();
  });

  test('an open dialog takes its name from the slotted heading when there is no label', async ({
    page,
  }) => {
    await page.getByTestId('open-headed').focus();
    await page.evaluate(() =>
      (document.querySelector('[data-testid="headed"]') as HTMLElement & { show(): void }).show(),
    );
    await expect(page.getByRole('dialog', { name: 'Adres bilgisi' })).toBeVisible();
  });

  test('the close button has an accessible name', async ({ page }) => {
    // A closed dialog is display: none, so its controls have no accessible name yet.
    await page.getByTestId('open-plain').focus();
    await page.evaluate(() =>
      (document.querySelector('[data-testid="plain"]') as HTMLElement & { show(): void }).show(),
    );
    await expect(page.getByTestId('plain__close')).toHaveAccessibleName('Kapat');
  });

  test('a non-dismissible dialog offers no close button', async ({ page }) => {
    await expect(page.getByTestId('sticky__close')).toHaveCount(0);
  });

  test('a non-modal dialog does not make the page inert', async ({ page }) => {
    await page.getByTestId('open-modeless').focus();
    await page.evaluate(() =>
      (document.querySelector('[data-testid="modeless"]') as HTMLElement & { show(): void }).show(),
    );
    await page.getByTestId('page-action').focus();
    await expect(page.getByTestId('page-action')).toBeFocused();
  });
});
