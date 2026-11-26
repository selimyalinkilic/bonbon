/**
 * E2E tests for bb-loading-dots on the playground fixture page `/pages/loading-dots.html`.
 *
 * The indicator is a status region: the tests read its role, its announced text and its parts.
 */
import { test } from '@playwright/test';

import { expect, loadingDots, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-loading-dots', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/loading-dots.html');
  });

  test('renders three dots, each with its own test id', async ({ page }) => {
    for (const dot of loadingDots(page, 'dots-md').dots) await expect(dot).toBeVisible();
    await expect(page.getByTestId('dots-md__dot-1')).toHaveCount(1);
    await expect(page.getByTestId('dots-md__dot-4')).toHaveCount(0);
  });

  test('announces the custom label through a status region', async ({ page }) => {
    const status = page.getByTestId('dots-labelled').getByRole('status');
    await expect(status).toContainText('Veriler getiriliyor');
  });

  test('sets data-state="loading" on the host', async ({ page }) => {
    await expect(page.getByTestId('dots-md')).toHaveBbState('loading');
  });

  test('every size renders its dots', async ({ page }) => {
    for (const size of ['sm', 'md', 'lg']) {
      await expect(page.getByTestId(`dots-${size}`)).toHaveAttribute('size', size);
      for (const dot of loadingDots(page, `dots-${size}`).dots) await expect(dot).toBeVisible();
    }
  });

  test('dots inside a dark-theme container still render', async ({ page }) => {
    for (const dot of loadingDots(page, 'dots-dark').dots) await expect(dot).toBeVisible();
  });
});
