/**
 * The docs site itself: every page has one visible main heading and no axe violation, in light and
 * dark. Serves the built docs (`apps/docs/dist`, from `pnpm build`) on its own port.
 */
import { createReadStream, existsSync, readdirSync, statSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join, normalize, resolve } from 'node:path';

import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

import { flows } from '../shared/templates.ts';

const root = resolve(import.meta.dirname, '../../apps/docs/dist');
const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.webm': 'video/webm',
  '.vtt': 'text/vtt',
};
const pages = existsSync(root)
  ? readdirSync(root, { recursive: true, encoding: 'utf8' })
      .filter((file) => /(^|\/)index\.html$/.test(file))
      .map((file) => `/${file.replace(/index\.html$/, '')}`)
      .sort()
  : [];

const templates = pages.flatMap(
  (page) => /^\/templates\/preview\/([^/]+)\/$/.exec(page)?.[1] ?? [],
);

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
    // A video asks for its parts; without them it loads again and again.
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '');
    if (!range) {
      createReadStream(file).pipe(res);
      return;
    }
    const { size } = statSync(file);
    const [start, end] = [Number(range[1]), Math.min(size - 1, Number(range[2] || size - 1))];
    res.writeHead(206, {
      'accept-ranges': 'bytes',
      'content-range': `bytes ${start}-${end}/${size}`,
      'content-length': end - start + 1,
    });
    createReadStream(file, { start, end }).pipe(res);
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

for (const path of pages.filter((page) =>
  /^\/(components\/[^/]+|lightbox|video|cropper|annotate|hotspots|form-builder|charts|editor)\/$/.test(
    page,
  ),
)) {
  test(`docs ${path}: nothing in the live demo collapsed`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(base + path, { waitUntil: 'networkidle' });
    const collapsed = await page.locator('.bb-demo').evaluateAll((demos) =>
      demos
        .flatMap((demo) => [...demo.querySelectorAll<HTMLElement>('*')])
        // Rendered without a size; what sits in a closed popup or dialog has no box at all.
        .filter((el) => el.localName.startsWith('bb-') && el.getClientRects().length > 0)
        // A gallery behind a button shows none of its links.
        .filter((el) => !el.matches('bb-lightbox:not(:has(a:not([hidden])))'))
        .filter((el) => {
          // A frame can be left around nothing: what counts is the room inside it.
          const base = el.shadowRoot?.querySelector<HTMLElement>('[part~="base"]');
          const style = base && getComputedStyle(base);
          const contained = style?.containerType === 'inline-size';
          const inside = contained
            ? base!.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
            : el.offsetWidth;
          return inside < 2 || el.offsetWidth < 2 || el.offsetHeight < 2;
        })
        .map((el) => el.outerHTML.slice(0, 80)),
    );
    expect(collapsed).toEqual([]);
  });
}

for (const path of pages.filter((page) =>
  /^\/(blocks|templates|themes)\/preview\/[^/]+\/$/.test(page),
)) {
  test(`${path}: whole on a phone, a tablet and a desktop`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('response', (r) => r.status() > 399 && errors.push(`${r.status()} ${r.url()}`));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(base + path, { waitUntil: 'networkidle' });
    for (const width of [320, 390, 768, 1100]) {
      await page.setViewportSize({ width, height: 800 });
      // Elements that measure themselves need a frame after the change of the width.
      await expect
        .configure({ soft: true })
        .poll(
          () =>
            page.evaluate(
              () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
            ),
          { message: `${width}: wider than the screen`, timeout: 2000 },
        )
        .toBe(0);
      const collapsed = await page.evaluate(() =>
        [...document.body.querySelectorAll<HTMLElement>('*')]
          .filter((el) => el.localName.startsWith('bb-') && el.getClientRects().length > 0)
          .filter((el) => el.offsetWidth < 2 || el.offsetHeight < 2)
          .map((el) => el.outerHTML.slice(0, 80)),
      );
      expect.soft(collapsed, `${width}`).toEqual([]);
    }
    expect(errors).toEqual([]);
  });
}

test('cropper: a file goes in and the part that is cut out comes back', async ({ page }) => {
  await page.goto(`${base}/cropper/`, { waitUntil: 'networkidle' });
  const demo = page.locator('.crop-try');
  await demo.locator('input[type=file]').setInputFiles({
    name: 'wide.svg',
    mimeType: 'image/svg+xml',
    buffer: Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300"><path fill="teal" d="M0 0h600v300H0z"/></svg>',
    ),
  });
  await expect
    .poll(() =>
      demo
        .locator('bb-cropper')
        .evaluate((el) => (el as HTMLElement & { crop?: { x: number } }).crop?.x),
    )
    .toBe(150);
  await demo.getByRole('button', { name: 'Cut it out' }).click();
  await expect(demo.getByText('PNG, 256 × 256')).toBeVisible();
  const result = demo.getByAltText('What you cut out');
  await expect(result).toBeVisible();
  expect(await result.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBe(256);
});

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

test('blocks: every one has its code for the frameworks', async ({ page }) => {
  await page.goto(`${base}/blocks/`);
  const links = await page
    .locator('.blk-list a')
    .evaluateAll((all) => [...new Set(all.map((one) => one.getAttribute('href')!))]);
  expect(links.length).toBeGreaterThan(33);
  for (const link of links) {
    await page.goto(`${base}${link}`, { waitUntil: 'commit' });
    await expect(page.locator('pre[data-language="tsx"]')).toHaveCount(2);
    await expect(page.locator('pre[data-language="tsx"]').first()).toContainText('export function');
    await expect(page.locator('pre[data-language="vue"]')).toContainText('<template>');
    await expect(page.locator('pre[data-language="svelte"]')).toContainText('<section');
    await expect(page.locator('pre[data-language="angular-ts"]')).toContainText('@Component');
    // React and Solid are both tsx.
    await expect(page.locator('pre[data-language="tsx"]').last()).toContainText('class="');
  }
  await page.getByRole('tab', { name: 'Vue' }).click();
  await expect(page.locator('pre[data-language="vue"]')).toBeVisible();
  // The choice stays for the next block.
  await page.goto(`${base}/blocks/hero/`);
  await expect(page.locator('pre[data-language="vue"]')).toBeVisible();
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
        const boxes = [...block.children]
          .map((child) => child.getBoundingClientRect())
          .filter((box) => box.width > 0);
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

test('buttons that need a second row do not lie on each other', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${base}/`);
  for (const width of [320, 390, 600, 820, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    const wrong = await page.locator('main a, main button, main bb-button').evaluateAll((all) => {
      const seen = all
        // Not the button inside of `bb-button`: it is the same one again.
        .filter((one) => one.getRootNode() === document && one.checkVisibility())
        .filter((one) => !one.closest('[aria-hidden="true"], pre'))
        .map((one) => ({ one, boxes: [...one.getClientRects()] }));
      return seen.flatMap(({ one, boxes }, i) =>
        seen.slice(i + 1).flatMap((other) => {
          if (one.contains(other.one)) return [];
          const hit = boxes.some((a) =>
            other.boxes.some(
              (b) =>
                Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2 &&
                Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2,
            ),
          );
          return hit ? `${one.textContent?.trim()} on ${other.one.textContent?.trim()}` : [];
        }),
      );
    });
    expect(wrong, `${width} px`).toEqual([]);
  }
});

test('the old examples lead to the blocks', async ({ page }) => {
  await page.goto(`${base}/examples/`);
  await expect(page).toHaveURL(/\/blocks\/$/);
});

/** What axe finds on the page as it is now. */
test('templates: the code to copy is whole and one script', async ({ page }) => {
  for (const name of templates) {
    await page.goto(`${base}/templates/${name}/`);
    const code = (type: string) =>
      page
        .locator(`pre[data-language="${type}"]`)
        .evaluate((pre) =>
          [...pre.querySelectorAll('.ec-line')].map((line) => line.textContent).join('\n'),
        );
    expect(await code('html')).not.toContain('<!-- block');
    const script = await code('js');
    const imports = script.match(/^import .*$/gm) ?? [];
    expect(new Set(imports).size, `${name}: an import twice`).toBe(imports.length);
    // Two parts that use the same name would break the script of whoever copies it.
    const broken = await page.evaluate((text) => {
      const AsyncFunction = (async () => undefined).constructor as FunctionConstructor;
      try {
        new AsyncFunction(text.replace(/^import .*$/gm, ''));
        return '';
      } catch (error) {
        return String(error);
      }
    }, script);
    expect(broken, name).toBe('');
  }
});

test('templates: everything is inside a landmark', async ({ page }) => {
  for (const name of templates) {
    await page.goto(`${base}/templates/preview/${name}/`, { waitUntil: 'networkidle' });
    const { violations } = await new AxeBuilder({ page }).withRules(['region']).analyze();
    expect(
      violations.flatMap((v) => v.nodes.map((n) => n.target.join(' '))),
      name,
    ).toEqual([]);
  }
});

test('template landing: the menu jumps to its part, the letter is answered', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${base}/templates/preview/landing/`, { waitUntil: 'networkidle' });
  await page.locator('bb-navbar').getByRole('link', { name: 'Prices' }).click();
  const title = page.getByRole('heading', { name: 'One price, no surprises' });
  await expect(title).toBeInViewport();
  const bar = (await page.locator('bb-navbar').boundingBox())!;
  expect((await title.boundingBox())!.y).toBeGreaterThan(bar.y + bar.height);
  await page.getByLabel('Email').fill('maya@example.com');
  await page.getByRole('button', { name: 'Send it to me' }).click();
  await expect(page.getByText('goes to maya@example.com')).toBeVisible();
});

for (const [name, { title, run }] of Object.entries(flows))
  test(`template ${name}: ${title}`, ({ page }) => run(page, `${base}/templates/preview/${name}/`));

test('templates: a page scrolls inside its frame', async ({ page }) => {
  await page.goto(`${base}/templates/landing/`, { waitUntil: 'networkidle' });
  const heights = await page
    .locator('iframe')
    .evaluate((frame: HTMLIFrameElement) => [
      frame.offsetHeight,
      frame.contentDocument!.documentElement.scrollHeight,
    ]);
  expect(heights[0]).toBeLessThan(900);
  expect(heights[1]).toBeGreaterThan(2000);
});

test('themes: the choices change the page in the frame, the code and the address', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
  await page.goto(`${base}/themes/`, { waitUntil: 'networkidle' });
  const code = page.locator('#pg-code');
  const inner = page.frameLocator('.pg-frame').locator('html');
  const accent = () =>
    inner.evaluate((root) => getComputedStyle(root).getPropertyValue('--bb-accent').trim());
  await expect(code).toHaveText('<html>');

  await page.getByRole('button', { name: 'Mint' }).click();
  await page.getByText('Round', { exact: true }).click();
  await expect(code).toHaveText('<html data-accent="mint" data-radius="round">');
  await expect(inner).toHaveAttribute('data-accent', 'mint');
  await expect(inner).toHaveAttribute('data-radius', 'round');

  // A dark color gets white text, and the choice survives another page and a new visit.
  const own = page.locator('#pg-own input').first();
  await own.fill('#1f7a5c');
  await own.press('Tab');
  await expect(code).toContainText('--bb-accent: #1f7a5c;');
  await expect(code).toContainText('--bb-on-accent: white;');
  await page.locator('#pg-view').click();
  await page.getByRole('option', { name: 'Store' }).click();
  await expect(page.frameLocator('.pg-frame').getByText('Everything for a good cup')).toBeVisible();
  await expect.poll(accent).toBe('#1f7a5c');
  await page.reload();
  await expect(code).toContainText('--bb-accent: #1f7a5c;');
  await expect.poll(accent).toBe('#1f7a5c');
  await expect(inner).toHaveAttribute('data-radius', 'round');

  await page.getByRole('button', { name: 'Start again' }).click();
  await expect(code).toHaveText('<html>');
  expect(new URL(page.url()).search).toBe('');
});

test('themes: a ready theme dresses the frame and is where the other choices start', async ({
  page,
}) => {
  await page.goto(`${base}/themes/`, { waitUntil: 'networkidle' });
  const code = page.locator('#pg-code');
  const inner = page.frameLocator('.pg-frame').locator('html');
  const card = page.getByRole('button', { name: /^Sunset/ });
  await card.click();
  await expect(card).toHaveAttribute('aria-pressed', 'true');
  await expect(code).toHaveText(
    /^import '@bonbonui\/tokens\/presets\/sunset\.css';\s+<html data-preset="sunset">$/,
  );
  const ink = () => inner.evaluate((root) => getComputedStyle(root).getPropertyValue('--bb-ink'));
  await expect.poll(ink).toContain('#43182b');
  await page.getByText('Soft', { exact: true }).first().click();
  await expect(code).toContainText('<html data-preset="sunset" data-radius="soft">');
  await page.reload();
  await expect(card).toHaveAttribute('aria-pressed', 'true');
  await expect(code).toContainText('data-radius="soft"');
  await page.getByRole('button', { name: /^Bonbon/ }).click();
  await expect(code).toHaveText('<html>');
});

test('themes: an address cannot bring in anything but known values', async ({ page }) => {
  const bad = encodeURIComponent('red;}</style><script>');
  await page.goto(`${base}/themes/?accent=${bad}&color=${bad}&depth=deep`);
  await expect(page.locator('#pg-code')).toHaveText('<html data-depth="deep">');
});

test('the old playground leads to the themes', async ({ page }) => {
  await page.goto(`${base}/playground/`);
  await expect(page).toHaveURL(/\/themes\/$/);
});

test.describe('blocks that do something', () => {
  test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: 'reduce' }));
  const open = (page: Page, name: string) =>
    page.goto(`${base}/blocks/preview/${name}/`, { waitUntil: 'networkidle' });

  test('chat: Enter sends, an empty message does not', async ({ page }) => {
    await open(page, 'chat');
    const field = page.getByRole('textbox', { name: 'Message to Maya Chen' });
    await field.press('Enter');
    await expect(page.locator('bb-chat-bubble')).toHaveCount(3);
    await field.fill('Yes, please');
    await field.press('Enter');
    await expect(page.locator('bb-chat-bubble').last()).toContainText('Yes, please');
    await expect(field).toHaveValue('');
  });

  test('notifications: reading them empties the filter', async ({ page }) => {
    await open(page, 'notifications');
    await page.getByText('New', { exact: true }).click();
    await expect(page.locator('bb-list-item:visible')).toHaveCount(2);
    await page.getByRole('button', { name: 'Mark all as read' }).click();
    await expect(page.getByRole('heading', { name: 'All read' })).toBeVisible();
  });

  test('table: search, plans, pages and the choice', async ({ page }) => {
    await open(page, 'table');
    const rows = page.getByRole('table').locator('tbody tr');
    await expect(rows).toHaveCount(5);
    await page.getByRole('button', { name: 'Next page' }).click();
    await expect(rows).toHaveCount(3);
    await page.getByRole('combobox', { name: 'Plan' }).click();
    await page.getByRole('option', { name: 'Office' }).click();
    await page.getByRole('option', { name: 'Taster' }).click();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('status').filter({ hasText: 'customers' })).toHaveText(
      '5 customers',
    );
    await page.getByRole('searchbox').fill('ada');
    await expect(rows).toHaveCount(1);
    await rows.getByRole('checkbox').check();
    await expect(page.getByRole('button', { name: 'Write to them' })).toBeVisible();
  });

  test('files: the menu deletes a file and the focus stays in the list', async ({ page }) => {
    await open(page, 'files');
    await page.getByRole('button', { name: 'More for Price list 2026' }).click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    await expect(page.locator('bb-list-item')).toHaveCount(2);
    await expect(page.getByRole('button', { name: 'More for Farm photos' })).toBeFocused();
  });

  test('product: the price follows the size, pictures open large', async ({ page }) => {
    await open(page, 'product');
    await page.getByRole('radio', { name: '1 kg' }).click();
    await expect(page.locator('.product-price')).toHaveText('$32');
    await page.getByRole('link', { name: 'A hand grinder' }).click();
    const viewer = page.getByRole('dialog', { name: 'Pictures of Winter roast' });
    await expect(viewer.getByRole('img', { name: 'A hand grinder' })).toBeVisible();
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Add to basket' }).click();
    await expect(page.getByText('Winter roast is in the basket: 1')).toBeVisible();
  });

  test('password and code: the way through and back', async ({ page }) => {
    await open(page, 'password');
    await page.getByRole('textbox', { name: 'Email' }).fill('maya@example.com');
    await page.getByRole('button', { name: 'Send the link' }).click();
    await expect(page.getByText('works for one hour')).toContainText('maya@example.com');
    await page.getByRole('button', { name: 'Use another email' }).click();
    await expect(page.getByRole('textbox', { name: 'Email' })).toBeFocused();

    await page.clock.install();
    await open(page, 'code');
    const fresh = page.getByRole('button', { name: 'Send a new code' });
    await expect(fresh).toBeDisabled();
    await page.clock.runFor(31_000);
    await expect(fresh).toBeEnabled();
    const code = page.locator('bb-pin-input input').first();
    await code.fill('111111');
    await expect(page.getByText('This code is not right')).toBeVisible();
    await code.fill('123456');
    await expect(page.getByText('Thank you, you are in.')).toBeVisible();
  });

  test('contact and newsletter: thank you after sending', async ({ page }) => {
    await open(page, 'contact');
    await page.getByRole('textbox', { name: 'Name' }).fill('Maya');
    await page.getByRole('textbox', { name: 'Email' }).fill('maya@example.com');
    await page.getByRole('textbox', { name: 'Message' }).fill('Hello');
    await page.getByRole('button', { name: 'Send' }).click();
    await expect(page.getByText('We answer within a day')).toBeVisible();
    await open(page, 'newsletter');
    await page.getByRole('textbox', { name: 'Email' }).fill('maya@example.com');
    await page.getByRole('button', { name: 'Send it to me' }).click();
    await expect(page.getByText('The next letter goes to maya@example.com.')).toBeVisible();
  });
});
