/** E2E tests for bb-list on the playground fixture page `/pages/list.html`. */
import { expect, test } from '@playwright/test';

import { setMotion } from '../../packages/testing/src/main.js';

test('a row with something at its end lights up and can be pressed over its whole width', async ({
  page,
}) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/list.html');
  const row = page.locator('bb-list-item', { hasText: 'Notifications' });
  await row.evaluate((el) => {
    const badge = document.createElement('bb-badge');
    badge.textContent = 'New';
    const toggle = document.createElement('bb-switch');
    toggle.setAttribute('aria-label', 'On');
    for (const one of [badge, toggle]) one.slot = 'end';
    el.append(badge, toggle);
    el.addEventListener('click', (event) => {
      if (event.composedPath().some((one) => one instanceof HTMLButtonElement))
        el.dataset['pressed'] = String(Number(el.dataset['pressed'] ?? 0) + 1);
    });
  });
  const box = (await row.boundingBox())!;
  const badge = (await row.locator('bb-badge').boundingBox())!;
  const middle = box.y + box.height / 2;

  /** The colors of the row at its beginning, before the badge and at its very end. */
  const colors = async () => {
    const shot = (await page.screenshot({ clip: box })).toString('base64');
    return page.evaluate(
      async ({ shot, at }) => {
        const image = new Image();
        image.src = `data:image/png;base64,${shot}`;
        await image.decode();
        const canvas = new OffscreenCanvas(image.width, image.height);
        const context = canvas.getContext('2d')!;
        context.drawImage(image, 0, 0);
        return at.map((x) => context.getImageData(x, 8, 1, 1).data.join(' '));
      },
      { shot, at: [8, Math.round(badge.x - box.x + 6), Math.round(box.width - 8)] },
    );
  };
  await page.mouse.move(0, 0);
  const calm = await colors();
  for (const x of [box.x + 60, badge.x + badge.width / 2, box.x + box.width - 5]) {
    await page.mouse.move(x, middle);
    await page.waitForTimeout(250);
    const lit = await colors();
    expect(new Set(lit).size, 'one color').toBe(1);
    expect(lit[0]).not.toBe(calm[0]);
  }

  // The focus ring goes around all of it, the badge included.
  await page.mouse.move(0, 0);
  await page.keyboard.press('Tab');
  await row.getByRole('button').first().focus();
  const ring = await row.evaluate((el) => {
    const { width, outlineStyle } = getComputedStyle(
      el.shadowRoot!.querySelector('[part~="row"]')!,
      '::before',
    );
    return { width: parseFloat(width), outlineStyle };
  });
  expect(ring).toEqual({ width: box.width, outlineStyle: 'solid' });

  await page.mouse.click(badge.x + badge.width / 2, middle);
  await expect(row).toHaveAttribute('data-pressed', '1');
  // What can be used itself stays on its own.
  await row.locator('bb-switch').click();
  await expect(row.locator('bb-switch')).toHaveJSProperty('checked', true);
  await expect(row).toHaveAttribute('data-pressed', '1');
});
