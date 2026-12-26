/** E2E tests for bb-lightbox on the playground fixture page `/pages/lightbox.html`. */
import { test, type Locator } from '@playwright/test';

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

/** Loaded, and its entrance is over. */
const settled = async (picture: Locator) => {
  await expect(picture).toHaveClass(/ready/);
  await picture.evaluate((el) => Promise.all(el.getAnimations().map((one) => one.finished)));
};

test.describe('bb-lightbox: what can be turned on', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    // The players of other sites are not asked in a test.
    await page.route(/youtube-nocookie|player\.vimeo/, (route) =>
      route.fulfill({ contentType: 'text/html', body: '<title>player</title>' }),
    );
    await page.goto('/pages/lightbox.html');
  });

  test('loop: the first slide comes after the last one', async ({ page }) => {
    const all = lightbox(page, 'all');
    await all.host.getByRole('link', { name: 'Plum' }).click();
    await all.previous.click();
    await expect(all.count).toHaveText('3 / 3');
    await page.keyboard.press('ArrowRight');
    await expect(all.count).toHaveText('1 / 3');
  });

  test('slideshow: starts and stops with its button, and is not read aloud', async ({ page }) => {
    const all = lightbox(page, 'all');
    await all.host.getByRole('link', { name: 'Plum' }).click();
    await expect(all.play).toHaveAccessibleName('Start the slideshow');
    await expect(all.progress).toHaveCount(0);
    await all.play.click();
    await expect(all.play).toHaveAccessibleName('Stop the slideshow');
    await expect(all.host.getByRole('status')).toHaveAttribute('aria-live', 'off');
    await expect(all.progress).toHaveCount(1);
    await expect(all.count).toHaveText('2 / 3');
    await expect(all.count).toHaveText('3 / 3');
    await all.play.click();
    await expect(all.host.getByRole('status')).toHaveAttribute('aria-live', 'polite');
    const place = await all.count.textContent();
    await page.waitForTimeout(1300);
    await expect(all.count).toHaveText(place!);
  });

  test('autoplay: goes by itself and ends with the last one', async ({ page }) => {
    await setMotion(page, 'soft');
    const auto = lightbox(page, 'auto');
    await auto.host.getByRole('link', { name: 'First' }).click();
    await expect(auto.play).toHaveAccessibleName('Stop the slideshow');
    await expect(auto.count).toHaveText('2 / 2');
    await expect(auto.play).toHaveAccessibleName('Start the slideshow');
    // Once more from the beginning.
    await auto.play.click();
    await expect(auto.count).toHaveText('1 / 2');
  });

  test('autoplay: stands still for people who want less motion', async ({ page }) => {
    const auto = lightbox(page, 'auto');
    await auto.host.getByRole('link', { name: 'First' }).click();
    await expect(auto.play).toHaveAccessibleName('Start the slideshow');
  });

  test('zoom: button, keys and wheel; arrow keys then move the picture', async ({ page }) => {
    const all = lightbox(page, 'all');
    await all.host.getByRole('link', { name: 'Plum' }).click();
    await settled(all.picture);
    const width = async () => (await all.picture.boundingBox())!.width;
    const before = await width();
    await all.zoom.click();
    expect(await width()).toBeCloseTo(before * 2, 0);
    await expect(all.zoom).toHaveAccessibleName('Zoom out');
    const x = async () => (await all.picture.boundingBox())!.x;
    const at = await x();
    await page.keyboard.press('ArrowRight');
    expect(await x()).toBeCloseTo(at - 80, 0);
    await expect(all.count).toHaveText('1 / 3');
    // It does not leave the room it has.
    for (let i = 0; i < 20; i++) await page.keyboard.press('ArrowRight');
    const [box, room] = [(await all.picture.boundingBox())!, (await all.stage.boundingBox())!];
    expect(box.x + box.width).toBeGreaterThan(room.x + room.width - 10);
    await page.keyboard.press('0');
    expect(await width()).toBeCloseTo(before, 0);
    await page.keyboard.press('+');
    expect(await width()).toBeCloseTo(before * 1.5, 0);
    await page.keyboard.press('0');
    await all.picture.hover();
    await page.mouse.wheel(0, -200);
    await expect.poll(width).toBeGreaterThan(before * 1.2);
    // The next one begins small.
    await all.next.click();
    await expect(all.zoom).toHaveAccessibleName('Zoom in');
  });

  test('zoom: a double click and the mouse that drags', async ({ page }) => {
    const all = lightbox(page, 'all');
    await all.host.getByRole('link', { name: 'Plum' }).click();
    await settled(all.picture);
    await all.picture.dblclick();
    await expect(all.zoom).toHaveAccessibleName('Zoom out');
    const before = (await all.picture.boundingBox())!;
    const room = (await all.stage.boundingBox())!;
    const [x, y] = [room.x + room.width / 2, room.y + room.height / 2];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 60, y + 30, { steps: 3 });
    await page.mouse.up();
    const after = (await all.picture.boundingBox())!;
    expect(after.x).toBeCloseTo(before.x + 60, 0);
    expect(after.y).toBeCloseTo(before.y + 30, 0);
    await expect(all.host).toHaveBbState('open');
  });

  test('two fingers zoom', async ({ page }) => {
    const all = lightbox(page, 'all');
    await all.host.getByRole('link', { name: 'Plum' }).click();
    await settled(all.picture);
    await all.stage.evaluate((stage) => {
      const send = (type: string, pointerId: number, clientX: number) =>
        stage.dispatchEvent(
          new PointerEvent(type, {
            pointerId,
            clientX,
            clientY: 300,
            pointerType: 'touch',
            isPrimary: pointerId === 1,
            bubbles: true,
          }),
        );
      send('pointerdown', 1, 200);
      send('pointerdown', 2, 300);
      send('pointermove', 2, 400);
      send('pointerup', 1, 200);
      send('pointerup', 2, 400);
    });
    await expect(all.zoom).toHaveAccessibleName('Zoom out');
    await expect(all.picture).toHaveCSS('scale', '2');
    await expect(all.count).toHaveText('1 / 3');
  });

  test('the picture follows the finger; pulling it down closes', async ({ page }) => {
    const all = lightbox(page, 'all');
    await all.host.getByRole('link', { name: 'Plum' }).click();
    await settled(all.picture);
    const send = (type: string, dy: number) =>
      all.stage.evaluate(
        (stage, [type, dy]) =>
          stage.dispatchEvent(
            new PointerEvent(type as string, {
              pointerId: 1,
              clientX: 200,
              clientY: 200 + (dy as number),
              pointerType: 'touch',
              isPrimary: true,
              bubbles: true,
            }),
          ),
        [type, dy],
      );
    await send('pointerdown', 0);
    await send('pointermove', 50);
    await expect(all.picture).toHaveCSS('translate', '0px 50px');
    await send('pointerup', 50);
    await expect(all.picture).toHaveCSS('translate', 'none');
    await send('pointerdown', 0);
    await send('pointermove', 120);
    await send('pointerup', 120);
    await expect(all.host).toHaveBbState('closed');
  });

  test('the mouse pulls the next slide in, and letting go does not close', async ({ page }) => {
    const photos = lightbox(page, 'photos');
    await photos.host.getByRole('link', { name: 'Cup' }).click();
    await settled(photos.picture);
    const room = (await photos.stage.boundingBox())!;
    const [x, y] = [room.x + room.width / 2, room.y + room.height / 2];
    const pull = async (by: number) => {
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + by / 2, y);
      await page.mouse.move(x + by, y);
      await page.mouse.up();
    };
    await pull(-200);
    await expect(photos.count).toHaveText('2 / 3');
    await pull(200);
    await expect(photos.count).toHaveText('1 / 3');
    // Nothing comes before the first one, and a short way is none.
    await pull(200);
    await pull(-20);
    await expect(photos.count).toHaveText('1 / 3');
    await expect(photos.host).toHaveBbState('open');
    for (const drag of ['touch', 'none']) {
      await photos.host.evaluate((el, value) => el.setAttribute('drag', value), drag);
      await pull(-200);
      await expect(photos.count).toHaveText('1 / 3');
    }
    await expect(photos.host).toHaveBbState('open');
  });

  test('a finger does nothing with drag="none" and no-pull-close', async ({ page }) => {
    const photos = lightbox(page, 'photos');
    await photos.host.evaluate((el) => {
      el.setAttribute('drag', 'none');
      el.setAttribute('no-pull-close', '');
    });
    await photos.host.getByRole('link', { name: 'Cup' }).click();
    await settled(photos.picture);
    for (const [dx, dy] of [
      [-200, 0],
      [0, 200],
    ] as const)
      await photos.stage.evaluate(
        (stage, [dx, dy]) => {
          const at = { pointerId: 9, pointerType: 'touch', isPrimary: true, bubbles: true };
          for (const [type, x, y] of [
            ['pointerdown', 0, 0],
            ['pointermove', dx, dy],
            ['pointerup', dx, dy],
          ] as const)
            stage.dispatchEvent(
              new PointerEvent(type, { ...at, clientX: 300 + x, clientY: 200 + y }),
            );
        },
        [dx, dy] as const,
      );
    await expect(photos.count).toHaveText('1 / 3');
    await expect(photos.host).toHaveBbState('open');
  });

  test('thumbnails: show where one is and lead there', async ({ page }) => {
    const all = lightbox(page, 'all');
    await all.host.getByRole('link', { name: 'Plum' }).click();
    const small = all.thumbnails.getByRole('button');
    await expect(small).toHaveCount(3);
    await expect(small.nth(0)).toHaveAttribute('aria-current', 'true');
    await small.nth(2).click();
    await expect(all.count).toHaveText('3 / 3');
    await expect(small.nth(2)).toHaveAttribute('aria-current', 'true');
    // One stop for the Tab key, and the focus goes along.
    await expect(all.thumbnails.locator('[tabindex="0"]')).toHaveCount(1);
    await page.keyboard.press('ArrowLeft');
    await expect(small.nth(1)).toBeFocused();
  });

  test('download: a link to the file', async ({ page }) => {
    const all = lightbox(page, 'all');
    await all.host.getByRole('link', { name: 'Plum' }).click();
    await expect(all.download).toHaveAccessibleName('Download');
    await expect(all.download).toHaveAttribute('download', '');
    await expect(all.download).toHaveAttribute('href', /^data:image/);
  });

  test('full screen: on and off, and closing leaves it', async ({ page }) => {
    const all = lightbox(page, 'all');
    await all.host.getByRole('link', { name: 'Plum' }).click();
    test.skip(!(await page.evaluate(() => document.fullscreenEnabled)), 'not in this browser');
    const full = () => page.evaluate(() => document.fullscreenElement !== null);
    await all.fullscreen.click();
    await expect(all.fullscreen).toHaveAccessibleName('Leave full screen');
    expect(await full()).toBe(true);
    await all.fullscreen.click();
    await expect.poll(full).toBe(false);
    await all.fullscreen.click();
    await expect.poll(full).toBe(true);
    await all.close.click();
    await expect.poll(full).toBe(false);
    await expect(all.host).toHaveBbState('closed');
  });

  test('a video plays from its own link, waits behind an arrow, and stops on closing', async ({
    page,
  }) => {
    const films = lightbox(page, 'films');
    const link = films.host.getByRole('link', { name: 'Boat', exact: true });
    const paused = () => films.video.evaluate((film) => (film as HTMLVideoElement).paused);
    await link.click();
    await expect(films.video).toHaveAttribute('aria-label', 'Boat');
    await expect(films.caption).toHaveText('A boat on a lake');
    await expect(films.video.locator('track')).toHaveAttribute('kind', 'captions');
    await expect.poll(paused).toBe(false);
    await films.next.click();
    await expect(films.video).toHaveAttribute('aria-label', 'Boat again');
    await expect(films.video).toHaveClass(/ready/);
    expect(await paused()).toBe(true);
    expect(await films.video.evaluate((film) => (film as HTMLVideoElement).muted)).toBe(true);
    await films.close.click();
    await expect(films.host).toHaveBbState('closed');
    await expect(films.video).toHaveCount(0);
  });

  test('YouTube and Vimeo are asked only when they are opened', async ({ page }) => {
    const asked: string[] = [];
    page.on('request', (request) => asked.push(request.url()));
    const films = lightbox(page, 'films');
    await films.host.getByRole('link', { name: 'Boat again' }).click();
    expect(asked.filter((url) => /youtube|vimeo/.test(url))).toEqual([]);
    await films.next.click();
    await expect(films.video).toHaveAttribute(
      'src',
      'https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ?rel=0&start=12',
    );
    await expect(films.video).toHaveAttribute('title', 'Talk');
    const box = (await films.video.boundingBox())!;
    expect(box.width / box.height).toBeCloseTo(16 / 9, 1);
    await films.next.click();
    await expect(films.video).toHaveAttribute(
      'src',
      'https://player.vimeo.com/video/1084537?dnt=1',
    );
    await films.next.click();
    await expect(films.stage).toHaveText('This video could not be loaded.');
    // The link with a script is none of the slides.
    await expect(films.count).toHaveText('5 / 5');
  });

  test('show(2) opens the third one', async ({ page }) => {
    const all = lightbox(page, 'all');
    await all.host.evaluate((el) => (el as HTMLElement & { show(at: number): void }).show(2));
    await expect(all.count).toHaveText('3 / 3');
  });
});
