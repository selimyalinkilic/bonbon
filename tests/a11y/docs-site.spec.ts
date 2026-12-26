/**
 * The docs site itself: every page has one visible main heading and no axe violation, in light and
 * dark. Serves the built docs (`apps/docs/dist`, from `pnpm build`) on its own port.
 */
import { createReadStream, existsSync, readdirSync, statSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join, normalize, resolve } from 'node:path';

import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const root = resolve(import.meta.dirname, '../../apps/docs/dist');
const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};
const pages = existsSync(root)
  ? readdirSync(root, { recursive: true, encoding: 'utf8' })
      .filter((file) => /(^|\/)index\.html$/.test(file))
      .map((file) => `/${file.replace(/index\.html$/, '')}`)
      .sort()
  : [];

let server: Server;
let base = '';
test.beforeAll(async () => {
  server = createServer((req, res) => {
    let file = normalize(join(root, new URL(req.url ?? '/', 'http://x').pathname));
    if (file.startsWith(root) && existsSync(file) && statSync(file).isDirectory())
      file = join(file, 'index.html');
    if (!file.startsWith(root) || !existsSync(file)) {
      res.writeHead(404).end();
      return;
    }
    res.setHeader('content-type', TYPES[extname(file)] ?? 'application/octet-stream');
    createReadStream(file).pipe(res);
  });
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
test.afterAll(() => {
  server.close();
});

test('the docs are built', () => {
  expect(pages.length, 'run `pnpm build` first').toBeGreaterThan(40);
});

for (const path of pages) {
  test(`docs ${path}: one visible h1, no axe violations`, async ({ page }) => {
    for (const theme of ['light', 'dark'] as const) {
      // Set before the page loads, so no color is measured in the middle of a theme change.
      await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: theme });
      await page.goto(base + path, { waitUntil: 'networkidle' });
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      // A block alone may be a part from the middle of a page.
      if (!path.startsWith('/blocks/preview/'))
        await expect(page.locator('h1:visible')).toHaveCount(1);
      // Code blocks that scroll get their tabindex from a script shortly after load. If it never
      // comes, axe reports the block below.
      await page
        .waitForFunction(
          () =>
            [...document.querySelectorAll('pre')].every(
              (pre) => pre.scrollWidth <= pre.clientWidth || pre.hasAttribute('tabindex'),
            ),
          undefined,
          { timeout: 3000 },
        )
        .catch(() => undefined);
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        // Starlight's search button: its visible text also holds the shortcut keys.
        .exclude('button[data-open-modal]')
        .analyze();
      expect
        .soft(
          violations.flatMap((v) =>
            v.nodes.map((n) => `${v.id}: ${n.target.join(' ')} ${n.any[0]?.message ?? ''}`),
          ),
          theme,
        )
        .toEqual([]);
    }
  });
}

for (const path of pages.filter((page) => /^\/components\/[^/]+\/$/.test(page))) {
  test(`docs ${path}: nothing in the live demo collapsed`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(base + path, { waitUntil: 'networkidle' });
    const collapsed = await page.locator('.bb-demo').evaluateAll((demos) =>
      demos
        .flatMap((demo) => [...demo.querySelectorAll<HTMLElement>('*')])
        // Rendered without a size; what sits in a closed popup or dialog has no box at all.
        .filter((el) => el.localName.startsWith('bb-') && el.getClientRects().length > 0)
        .filter((el) => el.offsetWidth < 2 || el.offsetHeight < 2)
        .map((el) => el.outerHTML.slice(0, 80)),
    );
    expect(collapsed).toEqual([]);
  });
}

for (const path of pages.filter((page) => /^\/blocks\/preview\/[^/]+\/$/.test(page))) {
  test(`block ${path}: whole on a phone, a tablet and a desktop`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('response', (r) => r.status() > 399 && errors.push(`${r.status()} ${r.url()}`));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(base + path, { waitUntil: 'networkidle' });
    for (const width of [320, 390, 768, 1100]) {
      await page.setViewportSize({ width, height: 800 });
      const { wide, collapsed } = await page.evaluate(() => ({
        wide: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        collapsed: [...document.body.querySelectorAll<HTMLElement>('*')]
          .filter((el) => el.localName.startsWith('bb-') && el.getClientRects().length > 0)
          .filter((el) => el.offsetWidth < 2 || el.offsetHeight < 2)
          .map((el) => el.outerHTML.slice(0, 80)),
      }));
      expect.soft(wide, `${width}: wider than the screen`).toBe(0);
      expect.soft(collapsed, `${width}`).toEqual([]);
    }
    expect(errors).toEqual([]);
  });
}

test('blocks: the frame follows the width that is chosen and the theme of the page', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
  await page.goto(`${base}/blocks/pricing/`, { waitUntil: 'networkidle' });
  const frame = page.locator('iframe');
  const inner = page.frameLocator('iframe');
  await inner.getByText('Yearly').click();
  await expect(inner.getByText('$210')).toBeVisible();
  const width = async () => (await frame.boundingBox())!.width;
  const before = await width();
  await page.getByText('Phone', { exact: true }).click();
  await expect.poll(width).toBeCloseTo(390, 0);
  expect(before).toBeGreaterThan(390);
  await page.evaluate(() => (document.documentElement.dataset['theme'] = 'dark'));
  await expect(inner.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('blocks: every small picture is in the middle of its card and has no scrollbar', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1920, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${base}/blocks/`);
  const cards = page.locator('.blk-thumb');
  for (const card of await cards.all()) {
    await card.scrollIntoViewIfNeeded();
    await expect(card.locator('iframe')).toHaveAttribute('data-placed', '');
  }
  const measure = () =>
    cards.evaluateAll((all) =>
      all.flatMap((card) => {
        const frame = card.querySelector('iframe')!;
        const inner = frame.contentDocument!;
        const block = inner.body.firstElementChild!;
        const outer = card.getBoundingClientRect();
        const at = frame.getBoundingClientRect();
        const scale = at.width / frame.offsetWidth;
        const boxes = [...block.children].map((child) => child.getBoundingClientRect());
        const top = at.top + Math.min(...boxes.map((b) => b.top)) * scale - outer.top;
        const bottom = outer.bottom - at.top - Math.max(...boxes.map((b) => b.bottom)) * scale;
        const problems = [];
        // A block that is taller than its card is cut off below on purpose.
        if (bottom > 0 && top > 0 && Math.abs(top - bottom) > 6)
          problems.push(`${frame.title}: ${Math.round(top)} above, ${Math.round(bottom)} below`);
        if (inner.documentElement.scrollHeight > frame.offsetHeight + 1)
          problems.push(`${frame.title}: scrolls`);
        return problems;
      }),
    );
  await expect.poll(measure).toEqual([]);
});

test('the old examples lead to the blocks', async ({ page }) => {
  await page.goto(`${base}/examples/`);
  await expect(page).toHaveURL(/\/blocks\/$/);
});
