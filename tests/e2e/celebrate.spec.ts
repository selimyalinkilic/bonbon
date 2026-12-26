/** E2E tests for bb-celebrate on the playground fixture page `/pages/celebrate.html`. */
import { test } from '@playwright/test';

import { celebrate, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'soft');
  await page.goto('/pages/celebrate.html');
});

test('throws pieces and cleans up after itself', async ({ page }) => {
  const { host } = celebrate(page, 'party');
  const pieces = page.locator('body > i[aria-hidden="true"]');
  await host.getByRole('button').click();
  await expect(pieces).toHaveCount(24);
  await expect(host).toHaveBbState('active');
  await expect(host).toHaveBbState('idle');
  await expect(pieces).toHaveCount(0);
});

test('starts from script and from its attribute', async ({ page }) => {
  const { host } = celebrate(page, 'quiet');
  await host.evaluate((el) => {
    el.addEventListener('bb-finish', () => (el.dataset['done'] = 'yes'));
    el.setAttribute('active', '');
  });
  await expect(host).toHaveAttribute('data-done', 'yes');
  await expect(host).not.toHaveAttribute('active');
});

test('takes its colors, speed and size from the attributes', async ({ page }) => {
  const { host } = celebrate(page, 'party');
  const burst = (set: Record<string, string>) =>
    host.evaluate(async (el, set) => {
      for (const [name, value] of Object.entries(set)) el.setAttribute(name, value);
      const done = new Promise((ok) => el.addEventListener('bb-finish', ok, { once: true }));
      void (el as HTMLElement & { celebrate(): Promise<void> }).celebrate();
      // The code of the confetti is loaded on first use.
      let pieces: HTMLElement[] = [];
      while (!pieces.length) {
        await new Promise((next) => requestAnimationFrame(next));
        pieces = [...document.querySelectorAll<HTMLElement>('body > i[aria-hidden="true"]')];
      }
      const seen = {
        colors: [...new Set(pieces.map((piece) => getComputedStyle(piece).backgroundColor))],
        time: Number(pieces[0]!.getAnimations()[0]!.effect!.getTiming().duration),
        width: pieces[0]!.offsetWidth,
      };
      await done;
      return seen;
    }, set);
  const plain = await burst({});
  expect(plain.colors).toHaveLength(6);
  const own = await burst({ colors: 'mint #ff0000', speed: '2', size: 'lg' });
  expect(own.colors).toHaveLength(2);
  expect(own.colors).toContain('rgb(255, 0, 0)');
  expect(own.time).toBeCloseTo(plain.time / 2);
  expect(own.width).toBeGreaterThan(plain.width);
});

test('the pieces stay visible for most of their time', async ({ page }) => {
  const { host } = celebrate(page, 'party');
  const seen = await host.evaluate(async (el) => {
    void (el as HTMLElement & { celebrate(): Promise<void> }).celebrate();
    let piece: HTMLElement | null = null;
    while (!piece) {
      await new Promise((next) => requestAnimationFrame(next));
      piece = document.querySelector<HTMLElement>('body > i[aria-hidden="true"]');
    }
    const flight = piece.getAnimations()[0]!;
    flight.pause();
    return [0.3, 0.6, 1].map((part) => {
      flight.currentTime = Number(flight.effect!.getTiming().duration) * part;
      return Number(getComputedStyle(piece).opacity);
    });
  });
  expect(seen).toEqual([1, 1, 0]);
});
