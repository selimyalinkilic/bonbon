/**
 * E2E tests for bb-menu on the playground fixture page `/pages/menu.html`: mouse, light dismiss,
 * focus return, placement. Every key is covered by the keyboard matrix in tests/a11y.
 */
import { test, type Page } from '@playwright/test';

import { expect, setMotion, waitForMotionIdle } from '../../packages/testing/src/main.js';

const state = (page: Page, id: string, value: string) =>
  expect(page.getByTestId(id)).toHaveBbState(value);

/** Records the values of `bb-choose` on the file menu. */
const watch = (page: Page, prevent = false) =>
  page.getByTestId('file').evaluate((el, stop) => {
    el.addEventListener('bb-choose', (event) => {
      el.dataset['chosen'] = (event as CustomEvent<{ value: string }>).detail.value;
      if (stop) event.preventDefault();
    });
  }, prevent);

test.describe('bb-menu', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/menu.html');
  });

  test('a click on the trigger opens and closes it', async ({ page }) => {
    const trigger = page.getByTestId('file-trigger');
    const native = page.getByRole('button', { name: 'File actions' });
    await expect(native).toHaveAttribute('aria-haspopup', 'menu');
    await expect(native).toHaveAttribute('aria-expanded', 'false');
    await trigger.click();
    await state(page, 'file', 'open');
    await expect(native).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('menu', { name: 'File actions' })).toBeVisible();
    await trigger.click();
    await state(page, 'file', 'closed');
    await expect(native).toHaveAttribute('aria-expanded', 'false');
    await trigger.click();
    await state(page, 'file', 'open');
  });

  test('a click on an item reports it, closes the menu and returns the focus', async ({ page }) => {
    await watch(page);
    await page.getByTestId('file-trigger').click();
    await page.getByTestId('copy').click();
    await expect(page.getByTestId('file')).toHaveAttribute('data-chosen', 'copy');
    await state(page, 'file', 'closed');
    await expect(page.getByTestId('file-trigger')).toBeFocused();
  });

  test('preventDefault on bb-choose keeps it open', async ({ page }) => {
    await watch(page, true);
    await page.getByTestId('file-trigger').click();
    await page.getByTestId('copy').click();
    await expect(page.getByTestId('file')).toHaveAttribute('data-chosen', 'copy');
    await state(page, 'file', 'open');
  });

  test('a disabled item does nothing and the arrow keys skip it', async ({ page }) => {
    await watch(page);
    await page.getByTestId('file-trigger').click();
    // The mouse opened it: no item is active until an arrow key or a hover.
    await page.getByTestId('move').click({ force: true });
    await state(page, 'file', 'open');
    await expect(page.getByTestId('file')).not.toHaveAttribute('data-chosen');
    await page.getByTestId('copy').hover();
    await expect(page.getByTestId('copy')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByTestId('delete')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByTestId('rename')).toBeFocused();
  });

  test('a click elsewhere closes it and leaves the focus there', async ({ page }) => {
    await page.getByTestId('file-trigger').click();
    await state(page, 'file', 'open');
    await page.getByTestId('other').click();
    await state(page, 'file', 'closed');
    await expect(page.getByTestId('other')).toBeFocused();
  });

  test('opening one menu closes the other', async ({ page }) => {
    await page.getByTestId('view-trigger').click();
    await state(page, 'view', 'open');
    await page.getByTestId('file-trigger').click();
    await state(page, 'file', 'open');
    await state(page, 'view', 'closed');
  });

  test('checkbox items turn on and off and keep the menu open', async ({ page }) => {
    await page.getByTestId('view-trigger').click();
    await state(page, 'grid', 'checked');
    await page.getByTestId('grid').click();
    await page.getByTestId('rulers').click();
    await state(page, 'grid', 'unchecked');
    await state(page, 'rulers', 'checked');
    await state(page, 'view', 'open');
    await expect(page.getByRole('menuitemcheckbox', { name: /rulers/ })).toBeChecked();
  });

  test('a dialog opened by an item gives the focus back to the trigger', async ({ page }) => {
    await page.getByTestId('delete').evaluate((el) =>
      el.addEventListener('click', () => {
        const dialog = document.querySelector('[data-testid="confirm"]');
        (dialog as HTMLElement & { show(): void }).show();
      }),
    );
    for (const how of ['mouse', 'keyboard']) {
      if (how === 'mouse') {
        await page.getByTestId('file-trigger').click();
        await page.getByTestId('delete').click();
      } else {
        await page.getByTestId('file-trigger').focus();
        await page.keyboard.press('ArrowUp');
        await expect(page.getByTestId('delete')).toBeFocused();
        await page.keyboard.press('Enter');
      }
      await state(page, 'confirm', 'open');
      await state(page, 'file', 'closed');
      await page.keyboard.press('Escape');
      await state(page, 'confirm', 'closed');
      await expect(page.getByTestId('file-trigger'), how).toBeFocused();
    }
  });

  test('aligns with the trigger and flips near the bottom edge', async ({ page }) => {
    const box = async (id: string) => {
      const found = await page.getByTestId(id).boundingBox();
      if (!found) throw new Error(`${id} has no box`);
      return found;
    };
    await page.getByTestId('view-trigger').click();
    await waitForMotionIdle(page.getByTestId('view'));
    const trigger = await box('view-trigger');
    const menu = await box('view__menu');
    expect(menu.y).toBeGreaterThanOrEqual(trigger.y + trigger.height);
    expect(menu.x + menu.width).toBeCloseTo(trigger.x + trigger.width, 0);

    await page.getByTestId('low-trigger').click();
    await waitForMotionIdle(page.getByTestId('low'));
    await expect(page.getByTestId('low')).toHaveAttribute('data-side', 'top');
    const low = await box('low__menu');
    expect(low.y + low.height).toBeLessThanOrEqual((await box('low-trigger')).y);

    await page.evaluate(() => (document.documentElement.dir = 'rtl'));
    await page.getByTestId('file-trigger').click();
    await waitForMotionIdle(page.getByTestId('file'));
    const right = await box('file-trigger');
    const file = await box('file__menu');
    expect(file.x + file.width).toBeCloseTo(right.x + right.width, 0);
  });

  test('stays on a narrow screen when it fits on neither side of the trigger', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.getByTestId('view').evaluate((el) => {
      el.style.marginInlineStart = '130px';
      const item = document.createElement('bb-menu-item');
      item.textContent = 'A label that is long enough to be wide';
      el.append(item);
    });
    await page.getByTestId('view-trigger').click();
    await waitForMotionIdle(page.getByTestId('view'));
    const menu = await page.getByTestId('view__menu').boundingBox();
    expect(menu?.x).toBeGreaterThanOrEqual(0);
    expect((menu?.x ?? 0) + (menu?.width ?? 999)).toBeLessThanOrEqual(320);
    expect(menu?.width).toBeGreaterThan(230);
  });

  test('scrolling lists stay inside the screen and follow the keyboard', async ({ page }) => {
    await page.getByTestId('file').evaluate((el) => {
      for (let i = 0; i < 40; i += 1) {
        const item = document.createElement('bb-menu-item');
        item.textContent = `Extra ${i}`;
        item.dataset['testid'] = `extra-${i}`;
        el.append(item);
      }
    });
    await page.getByTestId('file-trigger').focus();
    await page.keyboard.press('ArrowUp');
    await expect(page.getByTestId('extra-39')).toBeFocused();
    await expect(page.getByTestId('extra-39')).toBeInViewport();
  });
});
