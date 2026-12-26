/** E2E tests for bb-carousel on the playground fixture page `/pages/carousel.html`. */
import { test } from '@playwright/test';

import { carousel, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/carousel.html');
});

test('moves with arrows, dots and by scrolling', async ({ page }) => {
  const { host, previous, next, dots, track } = carousel(page, 'cards');
  await host.evaluate((el) =>
    el.addEventListener('bb-slide-change', (event) => {
      const { index } = (event as CustomEvent<{ index: number }>).detail;
      el.dataset['seen'] = `${el.dataset['seen'] ?? ''}${index}`;
    }),
  );
  await expect(previous).toHaveAttribute('aria-disabled', 'true');
  await next.click();
  await expect(page.getByRole('group', { name: '2 / 4' })).toBeInViewport({ ratio: 0.9 });
  await dots.getByRole('button').nth(3).click();
  await expect(page.getByRole('group', { name: '4 / 4' })).toBeInViewport({ ratio: 0.9 });
  await expect(next).toHaveAttribute('aria-disabled', 'true');
  await track.evaluate((el) => el.scrollTo({ left: 0, behavior: 'instant' }));
  await expect(dots.locator('[aria-current]')).toHaveAccessibleName('Go to slide 1');
  await expect(host).toHaveAttribute('data-seen', '130');
});

test('shows two at once and ends with the last pair', async ({ page }) => {
  const { host, dots } = carousel(page, 'two');
  await expect(dots.getByRole('button')).toHaveCount(4);
  await dots.getByRole('button').last().click();
  await expect(host.getByRole('group', { name: '4 / 5' })).toBeInViewport({ ratio: 0.9 });
  await expect(host.getByRole('group', { name: '5 / 5' })).toBeInViewport({ ratio: 0.9 });
});
