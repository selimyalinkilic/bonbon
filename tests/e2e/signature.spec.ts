/** E2E tests for bb-signature on the playground fixture page `/pages/signature.html`. */
import { test, type Page } from '@playwright/test';

import { signature, expect, setMotion } from '../../packages/testing/src/main.js';

type Pad = HTMLElement & { value: string; toBlob(): Promise<Blob | null> };

const draw = async (page: Page, id: string, from: number, to: number) => {
  const box = (await signature(page, id).pad.boundingBox())!;
  await page.mouse.move(box.x + from, box.y + 40);
  await page.mouse.down();
  await page.mouse.move(box.x + (from + to) / 2, box.y + 90, { steps: 4 });
  await page.mouse.move(box.x + to, box.y + 50, { steps: 4 });
  await page.mouse.up();
};

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/signature.html');
});

test('draws strokes, takes the last one back and gives a picture', async ({ page }) => {
  const { host, pad, undo } = signature(page, 'sign');
  await expect(pad).toHaveAccessibleName('Your signature: empty');
  await draw(page, 'sign', 20, 120);
  await draw(page, 'sign', 140, 240);
  await expect(pad.locator('path')).toHaveCount(2);
  await expect(pad).toHaveAccessibleName('Your signature: signed');
  // The ink is where the pointer was.
  const ink = (await pad.locator('path').first().boundingBox())!;
  const box = (await pad.boundingBox())!;
  expect(Math.abs(ink.x - box.x - 20)).toBeLessThan(3);
  expect(Math.abs(ink.width - 100)).toBeLessThan(6);
  await undo.click();
  await expect(pad.locator('path')).toHaveCount(1);
  const png = await host.evaluate(async (el) => {
    const blob = await (el as Pad).toBlob();
    return { type: blob?.type, size: blob?.size ?? 0 };
  });
  expect(png.type).toBe('image/png');
  expect(png.size).toBeGreaterThan(200);
});

test('a typed name counts, goes with the form and comes back on reset', async ({ page }) => {
  const { host, pad, name, error, clear } = signature(page, 'sign');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(error).toHaveText('Sign or type your name');
  await name.fill('Maya & Co');
  await expect(error).toHaveText('');
  await expect(pad).toHaveAccessibleName('Your signature: signed as Maya & Co');
  await expect(name).toHaveValue('Maya & Co');
  const sent = await page
    .locator('form')
    .evaluate((form) => new FormData(form as HTMLFormElement).get('sign'));
  expect(sent).toMatch(/^data:image\/svg\+xml,/);
  await clear.click();
  await expect(name).toHaveValue('');
  await expect(clear).toBeFocused();
  await page.locator('form').evaluate((form) => (form as HTMLFormElement).reset());
  await expect(host).toHaveAttribute('data-state', 'idle');
});

test('drawing replaces the name, and a value is drawn again', async ({ page }) => {
  const { host, name } = signature(page, 'sign');
  await name.fill('Maya');
  await draw(page, 'sign', 20, 120);
  await expect(name).toHaveValue('');
  const value = await host.evaluate((el) => (el as Pad).value);
  const other = signature(page, 'draw');
  await other.host.evaluate((el, to) => ((el as Pad).value = to), value);
  await expect(other.pad.locator('path')).toHaveCount(1);
  await expect(other.host).toHaveAttribute('data-state', 'complete');
});
