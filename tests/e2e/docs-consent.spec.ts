/**
 * Visitor statistics of the docs site: nothing from Google and no cookie before a yes. Serves the
 * built docs (`apps/docs/dist`) under the public address; no request leaves the machine.
 */
import { existsSync, statSync } from 'node:fs';
import { join, normalize, resolve } from 'node:path';

import { expect, test, type Page } from '@playwright/test';

const root = resolve(import.meta.dirname, '../../apps/docs/dist');

/** Returns the addresses outside of the site that were asked for. */
async function serve(page: Page): Promise<string[]> {
  const outside: string[] = [];
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname !== 'bonbonui.dev' && url.hostname !== 'development.example') {
      outside.push(url.href);
      await route.fulfill({ contentType: 'text/javascript', body: '' });
      return;
    }
    let file = normalize(join(root, url.pathname));
    if (file.startsWith(root) && existsSync(file) && statSync(file).isDirectory())
      file = join(file, 'index.html');
    if (file.startsWith(root) && existsSync(file)) await route.fulfill({ path: file });
    else await route.fulfill({ status: 404, body: '' });
  });
  return outside;
}
const box = (page: Page) => page.getByRole('region', { name: 'Visitor statistics' });
const events = (page: Page) =>
  page.evaluate(() =>
    ((globalThis as { dataLayer?: ArrayLike<unknown>[] }).dataLayer ?? []).map((one) =>
      Array.from(one).map(String),
    ),
  );

test('nothing is loaded before a yes, and one yes is enough', async ({ page }) => {
  const outside = await serve(page);
  await page.goto('https://bonbonui.dev/getting-started/');
  await expect(box(page)).toBeVisible();
  expect(outside).toEqual([]);
  expect(await events(page)).toEqual([]);
  await box(page).getByRole('button', { name: 'Accept' }).click();
  await expect(box(page)).toBeHidden();
  await expect.poll(() => outside.length).toBe(1);
  expect(outside[0]).toContain('googletagmanager.com/gtag/js?id=G-');
  await page.goto('https://bonbonui.dev/components/button/');
  await expect.poll(() => outside.length).toBe(2);
  await expect(box(page)).toBeHidden();
});

test('a no is kept, and can be changed and taken back', async ({ page, context }) => {
  const outside = await serve(page);
  await page.goto('https://bonbonui.dev/');
  await box(page).getByRole('button', { name: 'Decline' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Cookie settings' })).toBeVisible();
  await expect(box(page)).toBeHidden();
  expect(outside).toEqual([]);

  await page.getByRole('button', { name: 'Cookie settings' }).click();
  await box(page).getByRole('button', { name: 'Accept' }).click();
  await expect.poll(() => outside.length).toBe(1);
  await context.addCookies([
    { name: '_ga', value: 'x', domain: '.bonbonui.dev', path: '/' },
    { name: '_ga_X', value: 'x', domain: '.bonbonui.dev', path: '/' },
  ]);
  await page.getByRole('button', { name: 'Cookie settings' }).focus();
  await page.keyboard.press('Enter');
  await expect(box(page).getByRole('button', { name: 'Decline' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(box(page)).toBeHidden();
  await expect(page.getByRole('button', { name: 'Cookie settings' })).toBeFocused();
  expect(await context.cookies()).toEqual([]);
});

test('copying an install command is counted after a yes', async ({ page }) => {
  await serve(page);
  await page.goto('https://bonbonui.dev/charts/');
  const copy = page.locator('.expressive-code .copy button').first();
  await copy.click();
  expect(await events(page)).toEqual([]);
  await box(page).getByRole('button', { name: 'Accept' }).click();
  await copy.click();
  expect((await events(page)).at(-1)).toEqual(['event', 'copy_code', '[object Object]']);
});

test('a browser that asks not to share is not asked', async ({ page }) => {
  const outside = await serve(page);
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'globalPrivacyControl', { value: true }),
  );
  await page.goto('https://bonbonui.dev/');
  await expect(page.getByRole('button', { name: 'Cookie settings' })).toBeVisible();
  await expect(box(page)).toBeHidden();
  expect(outside).toEqual([]);
});

test('other addresses neither ask nor count', async ({ page }) => {
  const outside = await serve(page);
  await page.goto('https://development.example/', { waitUntil: 'networkidle' });
  await expect(box(page)).toBeHidden();
  await expect(page.getByRole('button', { name: 'Cookie settings' })).toBeHidden();
  expect(outside).toEqual([]);
});
