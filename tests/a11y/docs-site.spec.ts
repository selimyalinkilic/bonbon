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
  /^\/(components\/[^/]+|lightbox|video|cropper|annotate|form-builder|charts|editor)\/$/.test(page),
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
const problems = async (page: Page): Promise<string[]> => {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  return violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(' ')}`));
};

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

test('template store: from the search to the order', async ({ page }) => {
  // Not `getByLabel`: after it, axe's rule `button-name` crashes the tab of Firefox on this page.
  const field = (name: string) => page.getByRole('textbox', { name, exact: true });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${base}/templates/preview/store/`, { waitUntil: 'networkidle' });
  const names = page.locator('.store-goods h2');
  await expect(names).toHaveCount(8);
  await page.getByRole('radio', { name: 'Coffee' }).click();
  await expect(names).toHaveCount(3);
  await page.getByRole('searchbox', { name: 'Search' }).fill('nothing like it');
  await expect(page.getByRole('heading', { name: 'Nothing fits' })).toBeVisible();
  await page.getByRole('button', { name: 'Show everything' }).click();
  await expect(names).toHaveCount(8);
  await page.getByRole('slider').first().press('End');
  await expect(names).toHaveCount(0);
  await page.getByRole('button', { name: 'Show everything' }).click();

  await page.getByRole('button', { name: 'Details of Winter roast' }).click();
  await page.getByRole('button', { name: 'Add for $18' }).click();
  const basket = page.locator('.store-basket');
  await expect(basket).toHaveAttribute('data-state', 'open');
  // Below $40 the shipping costs $5.
  await expect(basket.getByText('$23')).toBeVisible();
  await basket.getByRole('button', { name: /increase|more|plus|add/i }).click();
  await basket.getByRole('button', { name: /increase|more|plus|add/i }).click();
  await expect(basket.getByText('$54')).toBeVisible();
  expect(await problems(page)).toEqual([]);

  await page.getByRole('button', { name: 'Go to checkout' }).click();
  await expect(page.getByRole('heading', { name: 'Checkout' })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Pay $54' })).toBeVisible();
  expect(await problems(page)).toEqual([]);
  await field('Name').fill('Maya Chen');
  await field('Street and number').fill('1 Lake Road');
  await field('City').fill('Bath');
  await field('Card number').pressSequentially('4242424242424242');
  await field('Name on the card').fill('Maya Chen');
  await field('Valid until').pressSequentially('1230');
  await field('Security code').pressSequentially('123');
  await page.getByRole('button', { name: 'Pay $54' }).click();
  await expect(page.getByRole('heading', { name: 'Your order is on its way' })).toBeVisible();
  expect(await problems(page)).toEqual([]);
  await page.getByRole('button', { name: 'Back to the shop' }).click();
  await expect(names).toHaveCount(8);
  await page.getByRole('button', { name: 'Basket' }).click();
  await expect(page.getByRole('heading', { name: 'Still empty' })).toBeVisible();
});

test('template blog: search, read, like, comment and go back', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${base}/templates/preview/blog/`, { waitUntil: 'networkidle' });
  const list = page.locator('[data-view="list"]');
  const cards = list.locator('.blog-list li');
  await expect(cards).toHaveCount(6);
  await page.getByRole('radio', { name: 'Food' }).click();
  await expect(cards).toHaveCount(1);
  await page.getByRole('searchbox').fill('nothing like it');
  await expect(page.getByRole('heading', { name: 'No story about that yet' })).toBeVisible();
  await page.getByRole('button', { name: 'Show all stories' }).click();
  await expect(cards).toHaveCount(6);

  await cards.getByRole('link', { name: 'The soup that saved a Tuesday' }).click();
  const title = page.getByRole('heading', { level: 1, name: 'The soup that saved a Tuesday' });
  await expect(title).toBeFocused();
  expect(await problems(page)).toEqual([]);
  await page.getByRole('button', { name: '77 likes' }).click();
  await expect(page.getByRole('button', { name: '78 likes' })).toBeVisible();
  await page.locator('bb-scrollspy').getByRole('link', { name: 'With it' }).click();
  await expect(page.getByRole('heading', { name: 'With it' })).toBeInViewport();
  await expect
    .poll(() => page.locator('.blog-read').evaluate((el) => (el as HTMLProgressElement).value))
    .toBeGreaterThan(50);
  await page.getByRole('textbox', { name: 'Your name' }).fill('Nora');
  await page.getByRole('textbox', { name: 'Your comment' }).fill('I made it twice.');
  await page.getByRole('button', { name: 'Send the comment' }).click();
  await expect(page.locator('.blog-said')).toContainText('I made it twice.');
  await page.locator('.blog-next').getByRole('link').first().click();
  await expect(title).toHaveCount(0);
  await page.getByRole('link', { name: 'All stories' }).click();
  await expect(cards.first()).toBeInViewport();
});

test('template portfolio: filter, look at a picture, send a request', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${base}/templates/preview/portfolio/`, { waitUntil: 'networkidle' });
  const pictures = page.locator('.folio-work a');
  await expect(pictures).toHaveCount(8);
  await page.getByRole('radio', { name: 'Walls' }).click();
  await expect(pictures).toHaveCount(2);
  await pictures.nth(1).click();
  const large = page.locator('.folio-work').getByRole('dialog');
  await expect(large).toContainText('Harbour fish, 2024');
  await page.keyboard.press('ArrowRight');
  await expect(large).toContainText('Lights on, floor five, 2025');
  await page.keyboard.press('Escape');
  await expect(large).toBeHidden();
  await page.getByRole('textbox', { name: 'Name' }).fill('Maya');
  await page.getByRole('textbox', { name: 'Email' }).fill('maya@example.com');
  await page.getByRole('textbox', { name: 'Your idea' }).fill('A fish on our wall');
  await page.getByRole('button', { name: 'Send it' }).click();
  await expect(page.getByText('Maya, I will write to maya@example.com.')).toBeVisible();
  expect(await problems(page)).toEqual([]);
  await page.getByRole('button', { name: 'Write another one' }).click();
  await expect(page.getByRole('textbox', { name: 'Name' })).toHaveValue('');
});

test('template chat: rooms, messages, an answer, search and emptying a room', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${base}/templates/preview/chat/`, { waitUntil: 'networkidle' });
  const bubbles = page.locator('.talk-log bb-chat-bubble');
  await expect(bubbles).toHaveCount(5);
  await expect(bubbles.last()).toBeInViewport();
  await page.getByRole('link', { name: 'Design' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Design' })).toBeFocused();
  // Read now.
  await expect(
    page.locator('bb-sidebar-item', { hasText: 'Design' }).locator('bb-badge'),
  ).toHaveCount(0);
  const field = page.getByRole('textbox', { name: 'Message to Design' });
  await field.fill('Show me');
  await field.press('Enter');
  await expect(bubbles.nth(2)).toContainText('Show me');
  // The dots go, the answer comes.
  await expect(bubbles.last()).toHaveAttribute('side', 'start', { timeout: 5000 });
  await expect(page.locator('.talk-log [typing]')).toHaveCount(0, { timeout: 5000 });
  await expect(bubbles).toHaveCount(4);
  // An answer for a room that was left waits there.
  await field.fill('One more');
  await field.press('Enter');
  await page.keyboard.press('ControlOrMeta+k');
  await page.getByRole('combobox').fill('lun');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Lunch' })).toBeFocused();
  await expect(
    page.locator('bb-sidebar-item', { hasText: 'Design' }).locator('bb-badge'),
  ).toHaveText('1');
  expect(await problems(page)).toEqual([]);
  await page.getByRole('button', { name: 'About this room' }).click();
  await expect(page.locator('.talk-about bb-list-item')).toHaveCount(4);
  await page.getByRole('button', { name: 'Delete the messages' }).click();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Nothing here yet' })).toBeVisible();
  await expect(page.locator('.talk-about')).toHaveAttribute('data-state', 'closed');
});

test('template admin: search, pages, sorting, packing and every part of the menu', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${base}/templates/preview/admin/`, { waitUntil: 'networkidle' });
  const menu = page.locator('bb-sidebar');
  await menu.getByRole('link', { name: /Orders/ }).click();
  const rows = page.locator('bb-table tbody tr');
  await expect(rows).toHaveCount(6);
  expect(await problems(page)).toEqual([]);
  await page.getByRole('button', { name: /Total/ }).click();
  await expect(rows.first()).toContainText('$6');
  await page.locator('bb-pagination').getByText('2', { exact: true }).click();
  await expect(rows).toHaveCount(5);
  await expect(rows.last()).toContainText('$64');
  await page.getByLabel('Search a customer').fill('maya');
  await expect(rows).toHaveCount(2);

  const pack = page.getByRole('button', { name: 'Mark as packed' });
  await expect(pack).toBeDisabled();
  await rows.filter({ hasText: 'Winter roast' }).locator('input').check();
  await pack.click();
  await expect(page.getByText('One order is packed.')).toBeVisible();
  await expect(rows.filter({ hasText: 'Winter roast' })).toContainText('Packed');
  await expect(menu.locator('bb-badge')).toHaveText('3');
  await page.getByRole('button', { name: 'Open order 1042' }).click();
  await expect(page.getByRole('heading', { name: 'Order 1042' })).toBeVisible();
  await page.keyboard.press('Escape');

  for (const name of ['Customers', 'Settings', 'Overview']) {
    await menu.getByRole('link', { name }).click();
    await expect(page.locator('h1:visible')).toHaveCount(1);
    await expect(page.locator('h1:visible')).toBeFocused();
    expect(await problems(page), name).toEqual([]);
  }
});

test('template restaurant: the menu without meat, the Thursday and a table', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // A Monday: nobody is there.
  await page.clock.setFixedTime('2027-01-04T12:00:00');
  await page.goto(`${base}/templates/preview/restaurant/`, { waitUntil: 'networkidle' });
  await expect(page.getByText('Closed now, see you tomorrow')).toBeVisible();
  await expect(page.getByRole('row', { name: 'Monday, today Closed' })).toBeVisible();
  await page.getByRole('tab', { name: 'Mains' }).click();
  await expect(page.getByText('Sea bream', { exact: true })).toBeVisible();
  await page.getByRole('switch').click();
  await expect(page.getByText('Sea bream', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Pasta of the day')).toBeVisible();

  await page.getByRole('button', { name: 'Book a Thursday' }).click();
  await expect(page.locator('.booking bb-date-picker')).toHaveJSProperty('value', '2027-01-07');
  await expect(page.getByRole('textbox', { name: 'Name' })).toBeFocused();
  await page.keyboard.type('Maya Chen');
  await page.getByRole('textbox', { name: 'Phone' }).fill('7400123456');
  expect(await problems(page)).toEqual([]);
  await page.getByRole('button', { name: 'Book the table' }).click();
  await expect(page.getByText('Thursday, January 7 at 19:00, for 2.')).toBeVisible();

  await page.locator('.resto-pictures a').last().click();
  await expect(page.locator('.resto-pictures').getByRole('dialog')).toContainText('Lemon tart');
  await page.keyboard.press('Escape');

  // An hour before it opens, and a Sunday after it closed.
  await page.clock.setFixedTime('2027-01-08T16:00:00');
  await page.reload();
  await expect(page.getByText('Opens today at 17:00')).toBeVisible();
  await page.clock.setFixedTime('2027-01-10T21:30:00');
  await page.reload();
  await expect(page.getByText('Closed now, see you on Tuesday')).toBeVisible();
});

test('template event: my day, a speaker and a ticket', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.setFixedTime('2027-01-04T12:00:00');
  await page.goto(`${base}/templates/preview/event/`, { waitUntil: 'networkidle' });
  await expect(page.getByText('Saturday, February 6, from nine to five')).toBeVisible();
  await expect(page.getByRole('timer')).toHaveAccessibleName(/32 days/);

  const rows = page.locator('.fest-programme li');
  await expect(rows).toHaveCount(8);
  await page.getByRole('radio', { name: 'My day' }).click();
  await expect(page.getByText('Your day is still empty')).toBeVisible();
  await page.getByRole('radio', { name: 'Garden' }).click();
  await expect(rows).toHaveCount(4);
  const heart = page.getByRole('button', { name: 'Put Lunch and a swim into my day' });
  await heart.click();
  await expect(heart).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('radio', { name: 'My day' }).click();
  await expect(rows).toHaveCount(1);
  await heart.click();
  await expect(page.getByText('Your day is still empty')).toBeVisible();
  await expect(page.getByRole('radio', { name: 'My day' })).toBeFocused();

  await page.getByRole('button', { name: 'More about Leo Novak' }).click();
  await expect(page.locator('.fest-person')).toContainText('14:30, Draw your own label (Garden)');
  expect(await problems(page)).toEqual([]);
  await page.keyboard.press('Escape');

  await page.getByRole('radio', { name: /breakfast/ }).click();
  await page.getByRole('textbox', { name: 'Name on the ticket' }).fill('Ada Park');
  await page.getByRole('textbox', { name: 'Email' }).fill('ada@example.com');
  await page.getByRole('button', { name: 'Pay $36' }).click();
  const ticket = page.locator('.ticket');
  await expect(ticket).toContainText('With breakfast');
  await expect(ticket).toContainText('Saturday, February 6');
  await expect(ticket).toContainText('Ada Park');
  const code = await ticket.locator('code').textContent();
  await expect(ticket.locator('bb-qr-code')).toHaveJSProperty(
    'value',
    `https://example.com/ticket/${code}`,
  );
  expect(await problems(page)).toEqual([]);
  await page.getByRole('button', { name: 'Get another one' }).click();
  await expect(page.getByRole('button', { name: 'Pay $24' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Name on the ticket' })).toHaveValue('');
});

test('template project: move, search, change, add and delete a task', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.setFixedTime('2027-01-13T12:00:00');
  await page.goto(`${base}/templates/preview/project/`, { waitUntil: 'networkidle' });
  const column = (value: string) => page.locator(`[value="${value}"] .proj-card`);
  await expect(column('todo')).toHaveCount(3);
  await expect(page.getByText('Jan 12, late')).toBeVisible();
  expect(await problems(page)).toEqual([]);

  // Moved while the search hides the others: they keep their places.
  await page.getByRole('searchbox').fill('label');
  await expect(page.getByText('1 of 8 tasks')).toBeVisible();
  await page.locator('[value="todo"] [part~="handle"]').focus();
  for (const key of ['Space', 'ArrowRight', 'Space']) await page.keyboard.press(key);
  await expect(column('doing')).toHaveText(/Write the label/);
  await expect(page.locator('[value="doing"] [part~="handle"]')).toBeFocused();
  await page.getByRole('searchbox').fill('');
  await expect(column('todo')).toHaveCount(2);
  await expect(column('doing')).toHaveCount(3);

  await expect(
    page.getByRole('button', { name: 'Move Price for the big bag', exact: true }),
  ).toBeVisible();

  // A drag with the mouse does not open the task, a click does.
  const card = (await column('check').boundingBox())!;
  const goal = (await column('done').first().boundingBox())!;
  await page.mouse.move(card.x + 60, card.y + card.height - 8);
  await page.mouse.down();
  await page.mouse.move(goal.x + 60, goal.y + 10, { steps: 8 });
  await page.mouse.up();
  await expect(column('done')).toHaveCount(3);
  const task = page.locator('.proj-task');
  await expect(task).toHaveJSProperty('open', false);

  await page.getByRole('button', { name: 'Order beans from Huila', exact: true }).click();
  await expect(task).toContainText('Last year they were late.');
  await task.getByRole('checkbox').nth(1).click();
  await expect(task.locator('bb-progress')).toHaveJSProperty('value', 2);
  await page.getByRole('textbox', { name: 'Write a note' }).fill('Done, on Friday.');
  await task.getByRole('button', { name: 'Send' }).click();
  await expect(task.locator('.proj-notes li')).toHaveCount(2);
  await page.getByRole('combobox', { name: 'Where it stands' }).click();
  await page.getByRole('option', { name: 'To check' }).click();
  await expect(column('check')).toContainText('2/3');
  expect(await problems(page)).toEqual([]);
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'New task' }).click();
  await page.getByRole('textbox', { name: 'What is to do?' }).fill('Call the baker');
  await page.getByRole('textbox', { name: 'Until when?' }).fill('1/20/2027');
  await page.getByRole('button', { name: 'Add it' }).click();
  await expect(column('todo').last()).toContainText('Call the baker');

  await page.getByRole('link', { name: 'Calendar' }).click();
  await expect(page.getByRole('heading', { name: 'Calendar' })).toBeFocused();
  await expect(page.getByRole('heading', { name: 'January 2027' })).toBeVisible();
  const day = page.locator('.proj-days li:not([data-other])');
  await expect(day).toHaveCount(31);
  await expect(day.nth(19)).toContainText('Call the baker');
  await expect(day.nth(12)).toHaveAttribute('data-today');
  expect(await problems(page)).toEqual([]);
  await day.nth(19).getByRole('button').click();
  await page.getByRole('button', { name: 'Delete the task' }).click();
  await expect(page.getByText('Call the baker is deleted').first()).toBeVisible();
  await expect(day.nth(19).getByRole('button')).toHaveCount(0);
  await page.getByRole('button', { name: 'Month after' }).click();
  await expect(page.getByRole('heading', { name: 'February 2027' })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 800 });
  await expect(page.getByText('Nothing is due this month.')).toBeVisible();
  await page.getByRole('button', { name: 'Today' }).click();
  await expect(day.filter({ visible: true }).first()).toContainText('7 January, Thursday');

  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('link', { name: 'Team' }).click();
  await expect(page.locator('.proj-team li')).toHaveCount(4);
  expect(await problems(page)).toEqual([]);
  await page.getByRole('button', { name: 'Show on the board: Omar Haddad' }).click();
  await expect(page.getByText('2 of 8 tasks')).toBeVisible();
});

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
