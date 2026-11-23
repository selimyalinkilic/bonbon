/**
 * E2E tests for bb-loading-dots on the playground fixture page `/pages/loading-dots.html`.
 *
 * The indicator is a status region: the tests read its role, its announced text and its parts.
 */
import { test } from '@playwright/test';

import { expect, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-loading-dots', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/loading-dots.html');
  });

  test('renders three dots', async ({ page }) => {
    await expect(page.getByTestId('dots-md__dot')).toHaveCount(3);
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
      await expect(page.getByTestId(`dots-${size}__dot`)).toHaveCount(3);
    }
  });

  test('dots inside a dark-theme container still render', async ({ page }) => {
    await expect(page.getByTestId('dots-dark__dot')).toHaveCount(3);
  });
});
