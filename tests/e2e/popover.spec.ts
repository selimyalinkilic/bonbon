/**
 * E2E tests for bb-popover on the playground fixture page `/pages/popover.html`: focus, light
 * dismiss, lists and menus inside, placement. Every key is covered by the keyboard matrix.
 */
import { test, type Page } from '@playwright/test';

import { expect, setMotion, waitForMotionIdle } from '../../packages/testing/src/main.js';

const state = (page: Page, id: string, value: string) =>
  expect(page.getByTestId(id)).toHaveBbState(value);
const box = async (page: Page, id: string) => {
  const found = await page.getByTestId(id).boundingBox();
  if (!found) throw new Error(`${id} has no box`);
  return found;
};

test.describe('bb-popover', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/popover.html');
  });

  test('the trigger opens and closes it, and says so', async ({ page }) => {
    const native = page.getByRole('button', { name: 'Calendar view' });
    await expect(native).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(native).toHaveAttribute('aria-expanded', 'false');
    await native.click();
    await state(page, 'view', 'open');
    await expect(native).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('dialog', { name: 'Calendar view' })).toBeFocused();
    await native.click();
    await state(page, 'view', 'closed');
    await expect(page.getByTestId('view-trigger')).toBeFocused();
    await native.click();
    await state(page, 'view', 'open');
  });

  test('autofocus content takes the focus', async ({ page }) => {
    await page.getByTestId('rename-trigger').click();
    await page.keyboard.type('Groceries');
    await expect(page.getByTestId('name')).toHaveJSProperty('value', 'Groceries');
    await state(page, 'rename', 'open');
  });

  test('a click inside keeps it open, one elsewhere closes it', async ({ page }) => {
    await page.getByTestId('view-trigger').click();
    await page.getByTestId('weekends').click();
    await state(page, 'weekends', 'on');
    await state(page, 'view', 'open');
    await page.getByTestId('other').click();
    await state(page, 'view', 'closed');
    await expect(page.getByTestId('other')).toBeFocused();
  });

  test('close() from inside gives the focus back', async ({ page }) => {
    await page.getByTestId('save').evaluate((el) =>
      el.addEventListener('click', () => {
        (el.closest('bb-popover') as HTMLElement & { close(): void }).close();
      }),
    );
    await page.getByTestId('view-trigger').click();
    await page.getByTestId('save').click();
    await state(page, 'view', 'closed');
    await expect(page.getByTestId('view-trigger')).toBeFocused();
  });

  test('a select inside opens, chooses and closes without closing the popover', async ({
    page,
  }) => {
    await page.getByTestId('view-trigger').click();
    await page.getByTestId('day__trigger').click();
    await state(page, 'day', 'open');
    await page.getByTestId('sun').click();
    await expect(page.getByTestId('day')).toHaveJSProperty('value', 'sun');
    await state(page, 'view', 'open');
    await page.getByTestId('day__trigger').click();
    await page.keyboard.press('Escape');
    await state(page, 'day', 'closed');
    await state(page, 'view', 'open');
    await page.keyboard.press('Escape');
    await state(page, 'view', 'closed');
  });

  test('a menu inside does the same', async ({ page }) => {
    await page.getByTestId('view-trigger').click();
    await page.getByTestId('more-trigger').click();
    await state(page, 'more', 'open');
    await page.keyboard.press('Escape');
    await state(page, 'more', 'closed');
    await state(page, 'view', 'open');
    await page.getByTestId('more-trigger').click();
    await page.getByTestId('reset').click();
    await state(page, 'more', 'closed');
    await state(page, 'view', 'open');
    await expect(page.getByTestId('more-trigger')).toBeFocused();
  });

  test('sits where placement says', async ({ page }) => {
    await page.getByTestId('rename-trigger').click();
    await waitForMotionIdle(page.getByTestId('rename'));
    const under = await box(page, 'rename-trigger');
    const below = await box(page, 'rename__popover');
    expect(below.y).toBeGreaterThanOrEqual(under.y + under.height);
    expect(below.x + below.width / 2).toBeCloseTo(under.x + under.width / 2, -1);
    await page.getByTestId('about-trigger').click();
    await waitForMotionIdle(page.getByTestId('about'));
    const beside = await box(page, 'about-trigger');
    expect((await box(page, 'about__popover')).x).toBeGreaterThanOrEqual(beside.x + beside.width);
    await expect(page.getByTestId('about')).toHaveAttribute('data-side', 'right');
  });
});

for (const motion of ['mechanical', 'reduced'] as const) {
  // With the page scrolled, and with the entrance running: neither may change where it lands.
  test(`bb-popover stays on a phone screen, next to its trigger (${motion})`, async ({ page }) => {
    await setMotion(page, motion);
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto('/pages/popover.html');
    await page.evaluate(() => {
      document.body.style.minBlockSize = '1600px';
      scrollTo(0, 90);
    });
    for (const id of ['view', 'rename', 'about']) {
      await page.getByTestId(id).evaluate((el) => (el as HTMLElement & { show(): void }).show());
      await waitForMotionIdle(page.getByTestId(id));
      // The spring may still be settling: a scale of 1.01 moves the edge by a pixel or two.
      await expect
        .poll(async () => (await box(page, `${id}__popover`)).x, { message: id })
        .toBeGreaterThanOrEqual(7.5);
      const right = async () => {
        const { x, width } = await box(page, `${id}__popover`);
        return x + width;
      };
      await expect.poll(right, { message: id }).toBeLessThanOrEqual(354);
      const at = await box(page, `${id}__popover`);
      const trigger = await box(page, `${id}-trigger`);
      await expect(page.getByTestId(id)).toHaveAttribute('data-side', 'bottom');
      expect(at.y - trigger.y - trigger.height, id).toBeLessThan(10);
      await page.keyboard.press('Escape');
      await state(page, id, 'closed');
      await waitForMotionIdle(page.getByTestId(id));
    }
  });
}
