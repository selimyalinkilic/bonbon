/**
 * E2E tests for bb-toast, bb-toast-region and the toast() API on the playground fixture page
 * `/pages/toast.html`. The page holds one region (max 3) and buttons that call toast().
 *
 * Locate only by `data-testid` and roles. No fixed waits: assertions retry. The timer tests run
 * on a fake clock (`page.clock`) and advance it explicitly, so they never sleep.
 */
import { test, type Page } from '@playwright/test';

import { expect, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-toast', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/toast.html');
  });

  test.describe('toast() API', () => {
    test('a toast() call shows its message in the page region', async ({ page }) => {
      await page.getByTestId('api-info-btn').click();
      const toast = page.getByTestId('api-info');
      await expect(toast).toHaveBbState('open');
      await expect(toast).toContainText('The parcel is on its way.');
      await expect(toast).toHaveAttribute('variant', 'info');
    });

    test('the close button dismisses the toast and removes it', async ({ page }) => {
      await page.getByTestId('api-info-btn').click();
      await page.getByTestId('api-info__close').click();
      await expect(page.getByTestId('api-info')).toHaveCount(0);
    });

    test('the action button runs onClick and dismisses the toast', async ({ page }) => {
      await page.getByTestId('api-sticky-btn').click();
      await page.getByRole('button', { name: 'Undo' }).click();
      await expect(page.getByTestId('action-result')).toHaveText('undo');
      await expect(page.getByTestId('api-sticky')).toHaveCount(0);
    });

    test('an error toast is announced as an alert', async ({ page }) => {
      await page.getByTestId('api-error-btn').click();
      await expect(page.getByTestId('api-error__toast')).toHaveAttribute('role', 'alert');
    });

    test('an info toast is an output element, which is polite status', async ({ page }) => {
      await page.getByTestId('api-info-btn').click();
      await expect(page.getByTestId('api-info__toast')).toHaveJSProperty('localName', 'output');
    });
  });

  test.describe('region and stacking', () => {
    test('at most max toasts are visible; the rest wait in the queue', async ({ page }) => {
      await page.getByTestId('api-burst-btn').click();
      for (const i of [1, 2, 3]) await expect(page.getByTestId(`burst-${i}__toast`)).toBeVisible();
      for (const i of [4, 5]) await expect(page.getByTestId(`burst-${i}__toast`)).toBeHidden();
    });

    test('dismissing a visible toast brings the next queued one in', async ({ page }) => {
      await page.getByTestId('api-burst-btn').click();
      await page.getByTestId('burst-1__close').click();
      await expect(page.getByTestId('burst-4__toast')).toBeVisible();
    });
  });

  test.describe('keyboard', () => {
    test('Escape dismisses the toast that holds focus', async ({ page }) => {
      await page.getByTestId('api-sticky-btn').click();
      await page.getByTestId('api-sticky__close').focus();
      await page.keyboard.press('Escape');
      await expect(page.getByTestId('api-sticky')).toHaveCount(0);
    });
  });

  test.describe('standalone toast', () => {
    test('a toast outside the region shows without it and dismisses from its close button', async ({
      page,
    }) => {
      await expect(page.getByTestId('standalone')).toHaveBbState('open');
      await page.getByTestId('standalone__close').click();
      await expect(page.getByTestId('standalone')).toHaveCount(0);
    });
  });
});

test.describe('bb-toast timers', () => {
  /**
   * Installs a fake clock that is paused at a known time, so the toast timers only move when the
   * test calls `runFor`. Without the pause, real time would keep running and shorten the timers.
   */
  async function openWithFrozenClock(page: Page): Promise<void> {
    await page.clock.install({ time: new Date('2026-12-09T12:00:00Z') });
    await setMotion(page, 'reduced');
    await page.goto('/pages/toast.html');
    await page.clock.pauseAt(new Date('2026-12-09T12:01:00Z'));
  }

  test('hover pauses the timer, and leaving resumes it with the time that was left', async ({
    page,
  }) => {
    await openWithFrozenClock(page);
    await page.getByTestId('api-info-btn').click();
    const toast = page.getByTestId('api-info');
    await expect(toast).toHaveBbState('open');

    await page.clock.runFor(3000);
    await expect(toast).toHaveBbState('open');
    const box = await toast.boundingBox();
    if (!box) throw new Error('toast has no box');
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await expect(toast).toHaveAttribute('data-paused', '');
    await page.clock.runFor(5000);
    await expect(toast).toHaveBbState('open');

    await page.mouse.move(0, 0);
    await expect(toast).not.toHaveAttribute('data-paused', '');
    await page.clock.runFor(999);
    await expect(toast).toHaveBbState('open');
    await page.clock.runFor(1);
    await expect(toast).toHaveCount(0);
  });

  test('focus inside the toast pauses the timer until focus leaves', async ({ page }) => {
    await openWithFrozenClock(page);
    await page.getByTestId('api-info-btn').click();
    const toast = page.getByTestId('api-info');
    await page.getByTestId('api-info__close').focus();
    await expect(toast).toHaveAttribute('data-paused', '');

    await page.clock.runFor(10_000);
    await expect(toast).toHaveBbState('open');

    await page.getByTestId('api-error-btn').focus();
    await expect(toast).not.toHaveAttribute('data-paused', '');
    await page.clock.runFor(3999);
    await expect(toast).toHaveBbState('open');
    await page.clock.runFor(1);
    await expect(toast).toHaveCount(0);
  });

  test('a second toast with motion on does not freeze the page', async ({ page }) => {
    // The suite default is reduced motion, which skips the layout animation that once looped.
    await setMotion(page, 'soft');
    await page.goto('/pages/toast.html');
    await page.getByTestId('api-info-btn').click();
    await expect(page.getByTestId('api-info')).toHaveBbState('open');
    await page.getByTestId('api-error-btn').click();
    await expect(page.getByTestId('api-error')).toHaveBbState('open');
    // A page stuck in an endless slotchange loop never answers this.
    expect(await page.evaluate(() => 1 + 1)).toBe(2);
  });
});
