/**
 * Accessibility checks for bb-progress: the progressbar role, the accessible name, the ARIA
 * values, and the single polite live region. The axe-core scan lives in axe.spec.ts.
 */
import { test } from '@playwright/test';

import { expect, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-progress accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/progress.html');
  });

  test('a bar is a progressbar named by its label', async ({ page }) => {
    const bar = page.getByTestId('upload');
    await expect(bar).toHaveAttribute('role', 'progressbar');
    await expect(bar).toHaveAccessibleName('Yükleme');
    await expect(page.getByTestId('ring')).toHaveAccessibleName('Halka');
  });

  test('the ARIA values follow the value and the max', async ({ page }) => {
    await expect(page.getByTestId('upload')).toHaveAttribute('aria-valuemin', '0');
    await expect(page.getByTestId('upload')).toHaveAttribute('aria-valuemax', '100');
    await expect(page.getByTestId('upload')).toHaveAttribute('aria-valuenow', '40');
    await expect(page.getByTestId('max')).toHaveAttribute('aria-valuemax', '8');
    await expect(page.getByTestId('max')).toHaveAttribute('aria-valuenow', '2');
  });

  test('an indeterminate bar has no aria-valuenow and says that it is loading', async ({
    page,
  }) => {
    const busy = page.getByTestId('busy');
    await expect(busy).toHaveAttribute('role', 'progressbar');
    await expect(busy).not.toHaveAttribute('aria-valuenow', /.*/);
    await expect(busy).toHaveAttribute('aria-valuetext', 'Yükleniyor');
  });

  test('the visible percentage is hidden from assistive tech', async ({ page }) => {
    await expect(page.getByTestId('upload__value')).toHaveAttribute('aria-hidden', 'true');
  });

  test('completion is announced once through a polite live region', async ({ page }) => {
    const live = page.getByTestId('live').locator('[aria-live="polite"]');
    await page.getByTestId('advance').click();
    await expect(live).toHaveText('Tamamlandı');
    await expect(page.getByTestId('live').locator('[aria-live]')).toHaveCount(1);
  });

  test('a bar in a dark container keeps its name', async ({ page }) => {
    await expect(page.getByTestId('dark')).toHaveAccessibleName('Koyu');
  });
});
