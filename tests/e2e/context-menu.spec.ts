/** E2E tests for bb-context-menu on the playground fixture page `/pages/context-menu.html`. */
import { test } from '@playwright/test';

import { contextMenu, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/context-menu.html');
});

test('opens at the pointer, chooses, and gives the focus back', async ({ page }) => {
  const { host, menu } = contextMenu(page, 'it');
  await page.locator('#area').focus();
  const box = (await page.locator('#area').boundingBox())!;
  await page.mouse.click(box.x + 60, box.y + 50, { button: 'right' });
  await expect(menu).toBeVisible();
  const at = (await menu.boundingBox())!;
  expect(Math.abs(at.x - (box.x + 60))).toBeLessThan(12);
  expect(Math.abs(at.y - (box.y + 50))).toBeLessThan(16);
  const chosen = host.evaluate(
    (el) =>
      new Promise((done) =>
        el.addEventListener('bb-choose', (event) => done((event as CustomEvent).detail.value)),
      ),
  );
  await page.getByRole('menuitem', { name: 'Rename' }).click();
  expect(await chosen).toBe('rename');
  await expect(menu).toBeHidden();
  await expect(page.locator('#area')).toBeFocused();
});

test('a second right click moves it', async ({ page }) => {
  const { menu } = contextMenu(page, 'it');
  const box = (await page.locator('#area').boundingBox())!;
  await page.mouse.click(box.x + 20, box.y + 120, { button: 'right' });
  await expect(menu).toBeVisible();
  const first = (await menu.boundingBox())!;
  await page.mouse.click(box.x + 100, box.y + 20, { button: 'right' });
  await expect.poll(async () => (await menu.boundingBox())?.x).not.toBe(first.x);
  await expect(menu).toBeVisible();
  await page.locator('h1').click();
  await expect(menu).toBeHidden();
});

test('a resting finger opens it and does not follow the link', async ({ page }) => {
  const { menu } = contextMenu(page, 'it');
  const send = (type: string) =>
    page.locator('#link').dispatchEvent(type, {
      pointerType: 'touch',
      isPrimary: true,
      clientX: 60,
      clientY: 120,
      bubbles: true,
      composed: true,
    });
  await send('pointerdown');
  await page.waitForTimeout(600);
  // In one go, as the browser sends them.
  await page.locator('#link').evaluate((el: HTMLElement) => {
    el.dispatchEvent(
      new PointerEvent('pointerup', { pointerType: 'touch', bubbles: true, composed: true }),
    );
    el.click();
  });
  await expect(menu).toBeVisible();
  expect(page.url()).not.toContain('#gone');
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  // A short touch is a click as ever.
  await send('pointerdown');
  await send('pointerup');
  await page.waitForTimeout(100);
  await expect(menu).toBeHidden();
});
