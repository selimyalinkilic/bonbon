/** E2E tests for bb-marquee on the playground fixture page `/pages/marquee.html`. */
import { test } from '@playwright/test';

import { marquee, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/marquee.html');
});

test('every entry goes by, without gaps and copies', async ({ page }) => {
  await setMotion(page, 'soft');
  await page.reload();
  for (const id of ['band', 'back']) {
    const host = page.getByTestId(id);
    await host.evaluate((el) => el.setAttribute('speed', '61'));
    await expect(host).toHaveBbState('on');
    const spots = await host.evaluate((el) => {
      const items = [...el.children] as HTMLElement[];
      const animations = items.map((item) => item.getAnimations()[0]!);
      const loop = Number(animations[0]!.effect!.getTiming().duration);
      // Whatever the time is, two neighbors keep their distance.
      return [0, 0.21, 0.55, 0.83].map((part) => {
        for (const animation of animations) {
          animation.pause();
          animation.currentTime = part * loop;
        }
        return items.map((item) => item.getBoundingClientRect().left);
      });
    });
    const distances = spots.map((spot) => {
      const sorted = [...spot].sort((a, b) => a - b);
      return sorted.slice(1).map((left, i) => left - sorted[i]!);
    });
    for (const row of distances) for (const gap of row) expect(gap, id).toBeGreaterThan(40);
  }
});

test('stops with its button', async ({ page }) => {
  await setMotion(page, 'soft');
  await page.reload();
  const { host, toggle } = marquee(page, 'band');
  await toggle.click();
  await expect(host).toHaveBbState('off');
  await expect(toggle).toHaveAccessibleName('Play');
  await expect(host).toHaveAttribute('data-paused');
});
