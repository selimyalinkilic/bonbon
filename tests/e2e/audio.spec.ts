/** E2E tests for bb-audio on the playground fixture page `/pages/audio.html`. */
import { test, type Page } from '@playwright/test';

import { audio, expect, setMotion } from '../../packages/testing/src/main.js';

const sound = (page: Page, id: string) => page.getByTestId(id).locator('audio');
const read = <
  K extends 'paused' | 'muted' | 'volume' | 'currentTime' | 'playbackRate' | 'controls',
>(
  page: Page,
  id: string,
  key: K,
) => sound(page, id).evaluate((el, key) => (el as HTMLAudioElement)[key], key);

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/audio.html');
  for (const id of ['all', 'plain', 'known'])
    await expect
      .poll(() => sound(page, id).evaluate((el) => (el as HTMLAudioElement).readyState))
      .toBeGreaterThan(0);
});

test('plays and pauses, and takes the place of the native controls', async ({ page }) => {
  const all = audio(page, 'all');
  expect(await read(page, 'all', 'controls')).toBe(false);
  await expect(page.getByRole('group', { name: 'Music box' })).toBeVisible();
  await expect(page.getByTestId('all__time')).toHaveText('0:00 / 0:12');
  await all.toggle();
  await expect(page.getByTestId('all')).toHaveBbState('active');
  await expect(page.getByTestId('all__play')).toHaveAccessibleName('Pause');
  await expect.poll(() => read(page, 'all', 'currentTime')).toBeGreaterThan(0.3);
  await all.toggle();
  await expect(page.getByTestId('all')).toHaveBbState('idle');
});

test('one that starts stops the other, unless it may mix', async ({ page }) => {
  await audio(page, 'all').toggle();
  await expect(page.getByTestId('all')).toHaveBbState('active');
  await audio(page, 'plain').toggle();
  await expect(page.getByTestId('all')).toHaveBbState('idle');
  await page.getByTestId('known').evaluate((el) => el.setAttribute('mix', ''));
  await audio(page, 'known').toggle();
  await expect(page.getByTestId('known')).toHaveBbState('active');
  await expect(page.getByTestId('plain')).toHaveBbState('active');
});

test('the position follows a press and the buttons, and ends', async ({ page }) => {
  const line = (await page.getByTestId('all__seek').boundingBox())!;
  await page.mouse.click(line.x + line.width / 2, line.y + line.height / 2);
  expect(await read(page, 'all', 'currentTime')).toBeCloseTo(6, 0);
  const at = await read(page, 'all', 'currentTime');
  await page.getByRole('button', { name: 'Forward 3 seconds' }).click();
  expect(await read(page, 'all', 'currentTime')).toBeCloseTo(at + 3, 1);
  await page.getByRole('button', { name: 'Back 3 seconds' }).click();
  expect(await read(page, 'all', 'currentTime')).toBeCloseTo(at, 1);
  await sound(page, 'all').evaluate((el) => {
    (el as HTMLAudioElement).currentTime = 11.8;
  });
  await audio(page, 'all').toggle();
  await expect(page.getByTestId('all')).toHaveBbState('complete');
  await expect(page.getByTestId('all__play')).toHaveAccessibleName('Play again');
  await audio(page, 'all').toggle();
  await expect(page.getByTestId('all')).toHaveBbState('active');
  expect(await read(page, 'all', 'currentTime')).toBeLessThan(5);
});

test('draws the waveform from the file or from given peaks, else a line', async ({ page }) => {
  const bars = (id: string) => page.getByTestId(`${id}__seek`).locator('svg.wave rect:not(.done)');
  await expect(bars('all')).toHaveCount(56);
  await expect(bars('known')).toHaveCount(11);
  await expect(bars('plain')).toHaveCount(0);
  await expect(page.getByTestId('plain__seek').locator('svg.line')).toBeVisible();
});

test('speed, sound and download', async ({ page }) => {
  const speed = page.getByTestId('all__speed');
  await expect(speed).toHaveAccessibleName('Speed, 1×');
  await speed.click();
  await expect(speed).toHaveText('1.25×');
  expect(await read(page, 'all', 'playbackRate')).toBe(1.25);
  for (let i = 0; i < 4; i += 1) await speed.click();
  await expect(speed).toHaveText('1×');
  await page.getByRole('button', { name: 'Mute' }).first().click();
  expect(await read(page, 'all', 'muted')).toBe(true);
  await expect(page.getByTestId('all__mute')).toHaveAccessibleName('Sound on');
  await expect(page.getByTestId('all__download')).toHaveAttribute('href', /tune.*\.flac$/);
  await expect(page.getByTestId('plain__mute')).toHaveCount(0);
});

test('a file that cannot be played says so', async ({ page }) => {
  await expect(page.getByTestId('gone')).toHaveBbState('invalid');
  await expect(page.getByTestId('gone').getByRole('alert')).toHaveText(
    'This recording could not be played.',
  );
});

test('gives the audio element back when it is taken out', async ({ page }) => {
  const controls = await page.getByTestId('plain').evaluate((el) => {
    const own = el.querySelector('audio')!;
    el.replaceWith(own);
    return own.controls;
  });
  expect(controls).toBe(true);
});

test('fits a narrow place', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await expect(page.getByTestId('all__volume')).toBeHidden();
  expect((await page.getByTestId('all__seek').boundingBox())!.width).toBeGreaterThan(60);
});

test('keeps its width in a flex row, as the demos on the site have it', async ({ page }) => {
  await page.evaluate(() => {
    for (const direction of ['row', 'column']) {
      const box = document.createElement('div');
      box.style.cssText = `display:flex;flex-direction:${direction};align-items:flex-start;inline-size:600px`;
      const player = document.querySelector('[data-testid="plain"]')!.cloneNode(true) as Element;
      player.setAttribute('data-testid', `in-${direction}`);
      box.append(player);
      document.querySelector('main')!.append(box);
    }
  });
  for (const id of ['in-row', 'in-column'])
    expect((await page.getByTestId(id).boundingBox())!.width).toBe(600);
});
