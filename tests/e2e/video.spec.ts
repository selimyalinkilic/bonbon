/** E2E tests for `@bonbon-ui/video` on the playground fixture page `/pages/video.html`. */
import { test, type Page } from '@playwright/test';

import { expect, setMotion, video } from '../../packages/testing/src/main.js';

const film = (page: Page, id: string) => page.getByTestId(id).locator('video');
const read = <
  K extends 'paused' | 'muted' | 'volume' | 'currentTime' | 'playbackRate' | 'controls',
>(
  page: Page,
  id: string,
  key: K,
) => film(page, id).evaluate((el, key) => (el as HTMLVideoElement)[key], key);

test.describe('bb-video', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/video.html');
    for (const id of ['all', 'plain'])
      await expect
        .poll(() => film(page, id).evaluate((el) => (el as HTMLVideoElement).readyState))
        .toBeGreaterThan(0);
  });

  test('plays and pauses: large button, small button, a click on the video', async ({ page }) => {
    const all = video(page, 'all');
    expect(await read(page, 'all', 'controls')).toBe(false);
    await expect(page.getByRole('group', { name: 'Boat' })).toBeVisible();
    await expect(all.host).toHaveBbState('idle');
    await all.start.click();
    await expect(all.host).toHaveBbState('active');
    await expect(all.start).toHaveCount(0);
    await expect(all.play).toHaveAccessibleName('Pause');
    await expect(all.time).not.toHaveText(/^0:00/);
    await all.play.click();
    await expect(all.host).toHaveBbState('idle');
    await film(page, 'all').click();
    await expect(all.host).toHaveBbState('active');
  });

  test('the large button looks and moves like bb-button', async ({ page }) => {
    const { start } = video(page, 'all');
    const look = (el: Element) => {
      const { borderRadius, borderColor, borderWidth, boxShadow, translate } = getComputedStyle(el);
      return { borderRadius, borderColor, borderWidth, boxShadow, translate };
    };
    // A real button next to it, so that a theme that changes one changes both.
    await page.evaluate(() => {
      const button = document.createElement('bb-button');
      button.dataset['testid'] = 'model';
      button.textContent = 'Model';
      document.querySelector('main')!.prepend(button);
    });
    const model = page.getByTestId('model__base');
    for (const act of [
      () => page.mouse.move(0, 0),
      (one: typeof start) => one.hover(),
      () => page.mouse.down(),
    ]) {
      const looks = [];
      for (const one of [model, start]) {
        if (act.length === 0) await one.hover();
        await act(one);
        await page.waitForTimeout(300);
        looks.push(await one.evaluate(look));
        // Up somewhere else: nothing is clicked.
        await page.mouse.move(0, 0);
        await page.mouse.up();
      }
      expect(looks[1]).toEqual(looks[0]);
    }
  });

  test('the position: line, skip buttons and the end', async ({ page }) => {
    const all = video(page, 'all');
    const line = all.seek.getByRole('slider', { name: 'Position' });
    await expect(all.time).toHaveText(/^0:00 \/ 0:0[678]$/);
    await line.fill('3');
    await expect.poll(() => read(page, 'all', 'currentTime')).toBeCloseTo(3, 0);
    await expect(line).toHaveAttribute('aria-valuetext', /^3 seconds of [678] seconds$/);
    await all.forward.click();
    await expect.poll(() => read(page, 'all', 'currentTime')).toBeCloseTo(5, 0);
    await all.back.click();
    await expect.poll(() => read(page, 'all', 'currentTime')).toBeCloseTo(3, 0);
    await line.focus();
    await page.keyboard.press('End');
    await expect(all.host).toHaveBbState('complete');
    await expect(all.play).toHaveAccessibleName('Play again');
    await all.play.click();
    await expect(all.host).toHaveBbState('active');
    await expect(all.time).toHaveText(/^0:0[01]/);
  });

  test('sound: button and line', async ({ page }) => {
    const all = video(page, 'all');
    await all.mute.click();
    expect(await read(page, 'all', 'muted')).toBe(true);
    await expect(all.mute).toHaveAccessibleName('Sound on');
    await all.volume.getByRole('slider').fill('0.5');
    expect(await read(page, 'all', 'muted')).toBe(false);
    expect(await read(page, 'all', 'volume')).toBe(0.5);
  });

  test('captions: on, off and another language', async ({ page }) => {
    const all = video(page, 'all');
    const modes = () =>
      film(page, 'all').evaluate((el) =>
        [...(el as HTMLVideoElement).textTracks].map(({ mode }) => mode === 'showing'),
      );
    await all.captions.click();
    await expect.poll(modes).toEqual([true, false]);
    await expect(all.captions).toHaveAttribute('aria-pressed', 'true');
    await all.language.click();
    await page.getByRole('menuitemcheckbox', { name: 'Deutsch' }).click();
    await expect.poll(modes).toEqual([false, true]);
    // Off and on again keeps the language.
    await all.captions.click();
    await expect.poll(modes).toEqual([false, false]);
    await all.captions.click();
    await expect.poll(modes).toEqual([false, true]);
    await expect(video(page, 'plain').captions).toHaveCount(0);
  });

  test('speed', async ({ page }) => {
    const all = video(page, 'all');
    for (const [name, rate] of [
      ['1.5×', 1.5],
      ['Normal', 1],
    ] as const) {
      await all.speed.click();
      await page.getByRole('menuitemcheckbox', { name }).click();
      await expect.poll(() => read(page, 'all', 'playbackRate')).toBe(rate);
      await all.speed.click();
      await expect(page.getByRole('menuitemcheckbox', { name })).toBeChecked();
      await expect(page.getByRole('menuitemcheckbox', { checked: true })).toHaveCount(1);
      await page.keyboard.press('Escape');
    }
  });

  test('keys work inside, and no-keys turns them off', async ({ page }) => {
    const all = video(page, 'all');
    await all.play.focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => read(page, 'all', 'currentTime')).toBeCloseTo(5, 0);
    await page.keyboard.press('ArrowDown');
    expect(await read(page, 'all', 'volume')).toBeCloseTo(0.9);
    await page.keyboard.press('m');
    expect(await read(page, 'all', 'muted')).toBe(true);
    await page.keyboard.press('Home');
    await page.keyboard.press('k');
    await expect(all.host).toHaveBbState('active');
    await page.keyboard.press('Space');
    await expect(all.host).toHaveBbState('idle');
    await all.host.evaluate((el) => el.setAttribute('no-keys', ''));
    await page.keyboard.press('k');
    await page.waitForTimeout(100);
    await expect(all.host).toHaveBbState('idle');
  });

  test('one with sound pauses the other', async ({ page }) => {
    await video(page, 'all').start.click();
    await expect(video(page, 'all').host).toHaveBbState('active');
    await video(page, 'plain').start.click();
    await expect(video(page, 'plain').host).toHaveBbState('active');
    await expect(video(page, 'all').host).toHaveBbState('idle');
  });

  test('a video that is not there says so', async ({ page }) => {
    const gone = video(page, 'gone');
    await expect(gone.host).toHaveBbState('invalid');
    await expect(gone.host.getByRole('alert')).toHaveText('This video could not be played.');
  });

  test('full screen: the controls go when nobody moves', async ({ page }) => {
    const all = video(page, 'all');
    test.skip(!(await page.evaluate(() => document.fullscreenEnabled)), 'not in this browser');
    await all.start.click();
    await all.fullscreen.click();
    await expect(all.fullscreen).toHaveAccessibleName('Leave full screen');
    await expect(all.bar).toHaveCSS('opacity', '0', { timeout: 6000 });
    await page.mouse.move(200, 200);
    await page.mouse.move(220, 220);
    await expect(all.bar).toHaveCSS('opacity', '1');
    await all.fullscreen.click();
    await expect.poll(() => page.evaluate(() => document.fullscreenElement === null)).toBe(true);
  });

  test('taken off the page the browser has its controls back', async ({ page }) => {
    const controls = await page.getByTestId('plain').evaluate((el) => {
      const own = el.querySelector('video')!;
      el.replaceWith(own);
      return own.controls;
    });
    expect(controls).toBe(true);
  });

  for (const width of [320, 390, 844])
    test(`everything fits on ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 700 });
      const all = video(page, 'all');
      const bar = (await all.bar.boundingBox())!;
      // The large button lies in the middle of the video, and nothing is black around it.
      const [own, start] = [
        (await film(page, 'all').boundingBox())!,
        (await all.start.boundingBox())!,
      ];
      expect(own.width / own.height).toBeCloseTo(2, 1);
      expect(start.y + start.height / 2).toBeCloseTo(own.y + own.height / 2, 0);
      expect(bar.y).toBeCloseTo(own.y + own.height, 0);
      for (const part of [all.play, all.mute, all.captions, all.fullscreen]) {
        const box = (await part.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(bar.x);
        expect(box.x + box.width).toBeLessThanOrEqual(bar.x + bar.width);
        expect(box.height).toBeGreaterThanOrEqual(24);
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      ).toBeLessThanOrEqual(0);
    });
});
