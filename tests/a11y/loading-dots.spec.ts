/**
 * Accessibility checks for bb-loading-dots: the accessible tree (status role and its name) and
 * the presentational use inside bb-button. Uses Playwright's ARIA snapshot, so no extra
 * accessibility engine is needed.
 */
import { test } from '@playwright/test';

import { expect, loadingDots, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-loading-dots accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/loading-dots.html');
  });

  test('each indicator is a status region with its label', async ({ page }) => {
    await expect(page.getByTestId('story-sizes')).toMatchAriaSnapshot(`
      - status: Yükleniyor
      - status: Yükleniyor
      - status: Yükleniyor
    `);
    await expect(page.getByTestId('story-label')).toMatchAriaSnapshot(`
      - status: Veriler getiriliyor
    `);
  });

  test('the dots themselves carry no role or name', async ({ page }) => {
    const status = page.getByTestId('dots-md').getByRole('status');
    await expect(status).toHaveCount(1);
    await expect(status).toHaveAccessibleName('');
    await expect(loadingDots(page, 'dots-md').dot(1)).toHaveAttribute('part', 'dot dot-1');
  });

  test('inside a loading bb-button the dots are presentational', async ({ page }) => {
    await page.goto('/pages/button.html');
    const host = page.getByTestId('loading');
    await expect(page.getByTestId('loading__spinner')).toHaveAttribute('aria-hidden', 'true');
    await expect(host.getByRole('status')).toHaveCount(0);
    await expect(host.getByRole('button', { name: 'Kaydediliyor' })).toHaveAttribute(
      'aria-busy',
      'true',
    );
  });
});
