/** E2E tests for bb-lightbox on the playground fixture page `/pages/lightbox.html`. */
import { test } from '@playwright/test';

import { expect, lightbox, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-lightbox', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/lightbox.html');
  });

  test('a link opens its picture large, with its texts', async ({ page }) => {
    const photos = lightbox(page, 'photos');
    await photos.host.getByRole('link', { name: 'Cup' }).click();
    await expect(page.getByRole('dialog', { name: 'Photos' })).toBeVisible();
    await expect(photos.picture).toHaveAccessibleName('Cup');
    await expect(photos.caption).toHaveText('A cup on a table');
    await expect(photos.count).toHaveText('1 / 3');
    await expect(photos.host.getByRole('status')).toHaveText('1 of 3, Cup');
    await expect(photos.close).toBeFocused();
    const box = (await photos.picture.boundingBox())!;
    const small = (await photos.host.locator('a img').first().boundingBox())!;
    expect(box.width).toBeGreaterThan(small.width * 2);
  });

  test('arrows move and stop at the ends; the caption goes with its picture', async ({ page }) => {
    const photos = lightbox(page, 'photos');
    const seen: number[] = [];
    await page.exposeFunction('seen', (index: number) => seen.push(index));
    await photos.host.evaluate((el) =>
      el.addEventListener('bb-slide-change', (event) =>
        (window as unknown as { seen(n: number): void }).seen(
          (event as CustomEvent<{ index: number }>).detail.index,
        ),
      ),
    );
    await photos.host.getByRole('link', { name: 'Cup' }).click();
    await expect(photos.previous).toHaveAttribute('aria-disabled', 'true');
    await photos.previous.click({ force: true });
    await photos.next.click();
    await expect(photos.picture).toHaveAccessibleName('Kettle');
    await expect(photos.caption).toHaveCount(0);
    await photos.next.click();
    await expect(photos.stage).toHaveText('This picture could not be loaded.');
    await expect(photos.next).toHaveAttribute('aria-disabled', 'true');
    await expect.poll(() => seen).toEqual([1, 2]);
  });

  test('closing by the button, Escape or a click beside the picture', async ({ page }) => {
    const photos = lightbox(page, 'photos');
    const link = photos.host.getByRole('link', { name: 'Kettle' });
    const closed = () => expect(photos.host).toHaveBbState('closed');
    await link.click();
    await photos.close.click();
    await closed();
    await expect(link).toBeFocused();
    await link.press('Enter');
    await page.keyboard.press('Escape');
    await closed();
    await link.click();
    // The picture itself does not close.
    await photos.picture.click();
    await expect(photos.host).toHaveBbState('open');
    await photos.stage.click({ position: { x: 5, y: 200 } });
    await closed();
  });

  test('a click with a key held down is left to the browser', async ({ page }) => {
    const photos = lightbox(page, 'photos');
    const kept = await photos.host.evaluate((el) => {
      const link = el.querySelector('a')!;
      let prevented = true;
      document.addEventListener(
        'click',
        (event) => {
          prevented = event.defaultPrevented;
          event.preventDefault();
        },
        { once: true },
      );
      link.dispatchEvent(
        new MouseEvent('click', { bubbles: true, cancelable: true, metaKey: true }),
      );
      return !prevented;
    });
    expect(kept).toBe(true);
    await expect(photos.host).toHaveBbState('closed');
  });

  test('it is one box on the page, so a grid does not tear its links apart', async ({ page }) => {
    await expect(lightbox(page, 'photos').host).toHaveCSS('display', 'block');
  });

  test('one picture has no arrows', async ({ page }) => {
    const one = lightbox(page, 'one');
    await one.host.getByRole('link').click();
    await expect(one.picture).toBeVisible();
    await expect(one.next).toHaveCount(0);
  });

  test('a finger swipes, but a short or an upright way does nothing', async ({ page }) => {
    const photos = lightbox(page, 'photos');
    await photos.host.getByRole('link', { name: 'Cup' }).click();
    const swipe = (x: number, y = 0) =>
      photos.stage.evaluate(
        (stage, [dx, dy]) => {
          const at = { pointerId: 7, pointerType: 'touch', isPrimary: true, bubbles: true };
          stage.dispatchEvent(
            new PointerEvent('pointerdown', { ...at, clientX: 200, clientY: 200 }),
          );
          stage.dispatchEvent(
            new PointerEvent('pointerup', { ...at, clientX: 200 + dx!, clientY: 200 + dy! }),
          );
        },
        [x, y],
      );
    await swipe(-20);
    await swipe(-60, 200);
    await expect(photos.count).toHaveText('1 / 3');
    await swipe(-120);
    await expect(photos.count).toHaveText('2 / 3');
    await swipe(120);
    await expect(photos.count).toHaveText('1 / 3');
  });

  for (const [width, height] of [
    [320, 568],
    [844, 390],
    [1920, 1080],
  ] as const) {
    test(`everything fits on ${width} x ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const photos = lightbox(page, 'photos');
      for (const name of ['Cup', 'Kettle']) {
        await photos.host.getByRole('link', { name }).click();
        await expect(photos.picture).toHaveClass('ready');
        const boxes = await Promise.all(
          [photos.close, photos.picture, photos.next].map(
            async (part) => (await part.boundingBox())!,
          ),
        );
        for (const box of boxes) {
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.y).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width).toBeLessThanOrEqual(width);
          expect(box.y + box.height).toBeLessThanOrEqual(height);
        }
        const [close, picture, next] = boxes;
        expect(picture!.y).toBeGreaterThanOrEqual(close!.y + close!.height);
        expect(picture!.y + picture!.height).toBeLessThanOrEqual(next!.y);
        await page.keyboard.press('Escape');
        await expect(photos.host).toHaveBbState('closed');
      }
    });
  }
});
