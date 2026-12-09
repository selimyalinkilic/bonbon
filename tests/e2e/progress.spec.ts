/**
 * E2E tests for bb-progress on the playground fixture page `/pages/progress.html`.
 *
 * The bar is read through its `progress()` helper and its test ids. Completion is driven by the
 * fixture's own button, so the test follows the same path a user would.
 */
import { test } from '@playwright/test';

import { expect, progress, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-progress', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/progress.html');
  });

  test('a determinate bar reports its value and percent text', async ({ page }) => {
    const bar = progress(page, 'upload');
    await expect(bar.host).toHaveBbState('loading');
    expect(await bar.valueNow()).toBe(40);
    expect(await bar.percent()).toBe(40);
    await expect(page.getByTestId('upload__value')).toContainText('40');
  });

  test('an indeterminate bar exposes no value', async ({ page }) => {
    const bar = progress(page, 'busy');
    expect(await bar.isIndeterminate()).toBe(true);
    expect(await bar.valueNow()).toBeNull();
    await expect(bar.host).not.toHaveAttribute('aria-valuenow', /.*/);
  });

  test('the max attribute sets the upper bound', async ({ page }) => {
    await expect(page.getByTestId('max')).toHaveAttribute('aria-valuemax', '8');
    expect(await progress(page, 'max').valueNow()).toBe(2);
  });

  test('a bar that starts complete reports the complete state', async ({ page }) => {
    expect(await progress(page, 'done').isComplete()).toBe(true);
  });

  test('reaching max completes the bar and announces it once', async ({ page }) => {
    const live = page.getByTestId('live').locator('[aria-live="polite"]');
    await expect(live).toHaveText('');

    await page.getByTestId('advance').click();
    await expect(page.getByTestId('live')).toHaveBbState('complete');
    await expect(live).toHaveText('Tamamlandı');
    await expect(page.getByTestId('live').locator('[aria-live]')).toHaveCount(1);
  });

  test('the completion pop runs unless the user prefers reduced motion', async ({ page }) => {
    const track = page.getByTestId('done__track');
    await expect
      .poll(() => track.evaluate((el) => getComputedStyle(el).animationName))
      .toContain('bb-progress-pop');
  });

  test('prefers-reduced-motion turns the completion pop off', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    const track = page.getByTestId('done__track');
    await expect
      .poll(() => track.evaluate((el) => getComputedStyle(el).animationName))
      .toBe('none');
  });
});
