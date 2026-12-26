/**
 * Accessibility checks for bb-select and bb-option: the combobox and listbox roles, the expanded
 * state, the option roles and selection, disabled options and the accessible name of the trigger.
 * The axe-core scan lives in axe.spec.ts; the key contract lives in e2e/select.spec.ts.
 */
import { test } from '@playwright/test';

import { expect, option, select, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-select accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/select.html');
  });

  test('the trigger is a collapsed combobox that names its listbox', async ({ page }) => {
    const trigger = page.getByTestId('sel-city__trigger');
    await expect(trigger).toHaveAttribute('role', 'combobox');
    await expect(trigger).toHaveAttribute('aria-haspopup', 'listbox');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).toHaveAccessibleName(/City/);
  });

  test('the trigger name carries the chosen value', async ({ page }) => {
    await select(page, 'sel-city').open();
    await option(page, 'opt-denizli').click();
    await expect(page.getByTestId('sel-city__trigger')).toHaveAccessibleName(/Denizli/);
  });

  test('the open trigger reports aria-expanded true and the listbox is a listbox', async ({
    page,
  }) => {
    await select(page, 'sel-city').open();
    await expect(page.getByTestId('sel-city__trigger')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByTestId('sel-city__listbox')).toHaveAttribute('role', 'listbox');
    await expect(page.getByTestId('sel-city__listbox')).toHaveAccessibleName(/City/);
  });

  test('each option is an option and the chosen one is aria-selected', async ({ page }) => {
    await select(page, 'sel-preset').open();
    await expect(option(page, 'course-physics').host).toHaveAttribute('role', 'option');
    await expect(option(page, 'course-physics').host).toHaveAttribute('aria-selected', 'true');
    await expect(option(page, 'course-chemistry').host).toHaveAttribute('aria-selected', 'false');
  });

  test('a disabled option is marked aria-disabled', async ({ page }) => {
    await expect(option(page, 'opt-mugla').host).toHaveAttribute('aria-disabled', 'true');
    await expect(option(page, 'opt-ankara').host).not.toHaveAttribute('aria-disabled', 'true');
  });

  test('a disabled select has a disabled trigger that is out of the tab order', async ({
    page,
  }) => {
    const trigger = page.getByTestId('sel-disabled__trigger');
    await expect(trigger).toBeDisabled();
    await expect(trigger).not.toBeFocused();
    await expect(trigger).toHaveAccessibleName(/Disabled choice/);
  });
});
