/** E2E tests for bb-countdown on the playground fixture page `/pages/countdown.html`. */
import { test } from '@playwright/test';

import { countdown, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
  await setMotion(page, 'reduced');
  await page.goto('/pages/countdown.html');
});

test('shows the time that is left and says it in words', async ({ page }) => {
  const { base } = countdown(page, 'time');
  await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'));
  const seconds = async () => {
    const said = (await base.getAttribute('aria-label')) ?? '';
    expect(said).toMatch(/^Sale ends in: 1 day 2 hours \d+ minutes? \d+ seconds?$/);
    const [, minutes, rest] = /(\d+) minutes? (\d+) seconds?$/.exec(said)!;
    return Number(minutes) * 60 + Number(rest);
  };
  const before = await seconds();
  await page.clock.runFor(10_000);
  expect(before - (await seconds())).toBe(10);
});

test('at the end it shows what the page gave and says so once', async ({ page }) => {
  const { host, base } = countdown(page, 'short');
  await host.evaluate((el) => {
    el.addEventListener('bb-complete', () => {
      el.dataset['times'] = String(Number(el.dataset['times'] ?? 0) + 1);
    });
    (el as HTMLElement & { restart(): void }).restart();
  });
  await expect(page.getByText('We are open!')).toBeHidden();
  await page.clock.runFor(8000);
  await expect(host).toHaveAttribute('data-state', 'complete');
  await expect(host).toHaveAttribute('data-times', '1');
  await expect(page.getByText('We are open!')).toBeVisible();
  await expect(base).toBeHidden();
});

test('keeps the order of the digits in right-to-left text', async ({ page }) => {
  const { host } = countdown(page, 'time');
  await page.evaluate(() => (document.documentElement.dir = 'rtl'));
  const digits = host.locator('[part=number]').first().locator('span');
  expect((await digits.first().boundingBox())!.x).toBeLessThan(
    (await digits.last().boundingBox())!.x,
  );
});

test('stays in one line on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 600 });
  const units = countdown(page, 'time').host.locator('[part=unit]');
  expect((await units.last().boundingBox())!.y).toBe((await units.first().boundingBox())!.y);
});

test('a moment that is over is just over', async ({ page }) => {
  const { host, base } = countdown(page, 'past');
  await expect(host).toHaveAttribute('data-state', 'complete');
  await expect(base).toHaveAccessibleName('Time left: 0 days 0 hours 0 minutes 0 seconds');
});
