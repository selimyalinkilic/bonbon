import { test } from '@playwright/test';

import { bb, expect, setAccent, setMotion, setTheme, waitForMotionIdle } from '../src/main.js';

test.describe('generic helpers on a native details', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/src/samples/details.html');
  });

  test('open, close and toggle', async ({ page }) => {
    const faq = bb(page).by('faq');
    await faq.open();
    await expect(faq.locator).toHaveAttribute('open', '');
    await faq.open();
    await expect(faq.locator).toHaveAttribute('open', '');
    await faq.close();
    await expect(faq.locator).not.toHaveAttribute('open', '');
    await faq.toggle();
    expect(await faq.isOpen()).toBe(true);
  });

  test('toHaveBbState reads data-state', async ({ page }) => {
    const faq = page.getByTestId('faq');
    await faq.evaluate((el) => el.setAttribute('data-state', 'open'));
    await expect(faq).toHaveBbState('open');
    await expect(faq).not.toHaveBbState('closed');
  });

  test('setMotion, setTheme and setAccent set root attributes', async ({ page }) => {
    await setMotion(page, 'reduced');
    await setTheme(page, 'dark');
    await setAccent(page, 'mint');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-motion', 'reduced');
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(html).toHaveAttribute('data-accent', 'mint');
    await setMotion(page, 'mechanical');
    await setTheme(page, 'system');
    await expect(html).not.toHaveAttribute('data-motion');
    await expect(html).not.toHaveAttribute('data-theme');
  });
});

test.describe('waitForMotionIdle', () => {
  test('resolves within 2x D when data-animating clears', async ({ page }) => {
    await page.goto('/src/samples/details.html');
    const D = 200;
    await page.getByTestId('start-motion').click();
    const mover = page.getByTestId('mover');
    await expect(mover).toHaveAttribute('data-animating', '');
    const started = Date.now();
    await waitForMotionIdle(mover);
    expect(Date.now() - started).toBeLessThan(2 * D);
    await expect(mover).not.toHaveAttribute('data-animating');
  });

  test('resolves immediately when nothing animates', async ({ page }) => {
    await page.goto('/src/samples/details.html');
    await waitForMotionIdle(page.getByTestId('mover'));
  });

  test('times out with a clear message when data-animating never clears', async ({ page }) => {
    await page.goto('/src/samples/details.html');
    await page.getByTestId('start-stuck').click();
    await expect(waitForMotionIdle(page.getByTestId('stuck'), { timeout: 300 })).rejects.toThrow(
      /waitForMotionIdle: .*still has \[data-animating\] after \d+ms/,
    );
  });
});
