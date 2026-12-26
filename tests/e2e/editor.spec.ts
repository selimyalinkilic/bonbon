/** E2E tests for `@bonbon-ui/editor` on the playground fixture page `/pages/editor.html`. */
import { expect, test, type Page } from '@playwright/test';

const box = (page: Page) => page.getByTestId('body').getByRole('textbox', { name: 'Message' });
const tool = (page: Page, name: string) =>
  page.getByTestId('body').getByRole('button', { name, exact: true });
const value = (page: Page) =>
  page.getByTestId('body').evaluate((el) => (el as HTMLElement & { value: string }).value);
const inner = (page: Page) => box(page).evaluate((el) => el.innerHTML);
/** A paste as the browser sends it. */
const paste = (page: Page, html: string) =>
  box(page).evaluate((el, html) => {
    const data = new DataTransfer();
    data.setData('text/html', html);
    data.setData('text/plain', 'plain');
    const event = new ClipboardEvent('paste', {
      clipboardData: data,
      bubbles: true,
      cancelable: true,
    });
    // Firefox leaves out what a script puts into the event.
    if (!event.clipboardData?.types.length)
      Object.defineProperty(event, 'clipboardData', { value: data });
    el.dispatchEvent(event);
  }, html);

const EVIL = `<p onclick="hit()">ok <b>bold</b> <a href="javascript:hit()">bad</a>
  <a href="java&#9;script:hit()">tab</a> <a href="https://a.example" onclick="hit()" style="position:fixed">good</a></p>
  <img src="x" onerror="hit()"><iframe srcdoc="<script>parent.hit()</script>"></iframe>
  <script>hit()</script><svg onload="hit()"><a xlink:href="javascript:hit()">s</a></svg>
  <form action="https://evil.example"><input name="password"></form><style>*{display:none}</style>
  <math><mtext><table><mglyph><style><img src=x onerror="hit()"></style></mglyph></table></mtext></math>`;

test.beforeEach(async ({ page }) => {
  await page.goto('/pages/editor.html');
  await expect(box(page)).toBeVisible();
});

test('writes, formats and sends JSON', async ({ page }) => {
  await box(page).click();
  await page.keyboard.type('hello ');
  await tool(page, 'Bold').click();
  await expect(tool(page, 'Bold')).toHaveAttribute('aria-pressed', 'true');
  await expect(box(page)).toBeFocused();
  await page.keyboard.type('world');
  expect(JSON.parse(await value(page))).toEqual({
    type: 'doc',
    content: [
      {
        type: 'paragraph',
        content: [
          { type: 'text', text: 'hello ' },
          { type: 'text', marks: [{ type: 'strong' }], text: 'world' },
        ],
      },
    ],
  });
  const sent = await page
    .locator('form')
    .evaluate((form: HTMLFormElement) => new FormData(form).get('body'));
  expect(sent).toBe(await value(page));
  await tool(page, 'Undo').click();
  await expect(tool(page, 'Redo')).toBeEnabled();
});

test('makes lists and headings while typing, and Tab leaves the text', async ({ page }) => {
  await box(page).click();
  await page.keyboard.type('## Plan');
  await page.keyboard.press('Enter');
  await page.keyboard.type('- Tent');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Lamp');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await expect(box(page).getByRole('heading', { level: 2 })).toHaveText('Plan');
  await expect(box(page).locator('ul ul')).toHaveCount(1);
  await page.keyboard.press('Shift+Tab');
  await expect(box(page)).not.toBeFocused();
});

test('sets, changes and removes a link, and refuses a dangerous one', async ({ page }) => {
  await box(page).click();
  await page.keyboard.type('list');
  await page.keyboard.press('Shift+Home');
  await tool(page, 'Link').click();
  const address = page.getByRole('textbox', { name: 'Address of the link' });
  await expect(address).toBeFocused();
  await address.fill('javascript:alert(1)');
  await address.press('Enter');
  await expect(page.getByRole('alert')).toContainText('https://');
  expect(await inner(page)).not.toContain('<a');
  await address.fill('example.com/a');
  await address.press('Enter');
  await expect(address).toBeHidden();
  await expect(box(page).locator('a')).toHaveAttribute('href', 'https://example.com/a');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowLeft');
  await tool(page, 'Link').click();
  await expect(address).toHaveValue('https://example.com/a');
  await page.getByRole('button', { name: 'Remove' }).click();
  await expect(box(page).locator('a')).toHaveCount(0);
  await expect(box(page)).toHaveText('list');
});

test('a hostile paste loses everything but its text', async ({ page }) => {
  await page.evaluate(() => {
    const seen = window as unknown as { hits: number; hit(): void };
    seen.hits = 0;
    seen.hit = () => (seen.hits += 1);
  });
  await box(page).click();
  await paste(page, EVIL);
  await expect(box(page)).toContainText('good');
  const markup = await inner(page);
  expect(markup).not.toMatch(
    /javascript:|<script|<iframe|<svg|<form|<input|<style|onerror|onclick|onload|position/i,
  );
  await expect(box(page).locator('a')).toHaveCount(1);
  expect(JSON.stringify(await value(page))).not.toMatch(/javascript:|onerror/i);
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => (window as unknown as { hits: number }).hits)).toBe(0);
});

test('a value that is not allowed is not shown', async ({ page }) => {
  const bad = JSON.stringify({
    type: 'doc',
    content: [
      {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: 'x',
            marks: [{ type: 'link', attrs: { href: 'javascript:alert(1)' } }],
          },
        ],
      },
    ],
  });
  for (const id of ['view', 'body']) {
    const host = page.getByTestId(id);
    await host.evaluate((el, bad) => ((el as HTMLElement & { value: string }).value = bad), bad);
    await expect(host.locator('a')).toHaveCount(0);
  }
  await expect(page.getByTestId('view')).toHaveAttribute('data-state', 'invalid');
});

test('the viewer shows text as text', async ({ page }) => {
  const view = page.getByTestId('view');
  await expect(view.getByRole('link', { name: 'the list' })).toHaveAttribute(
    'href',
    'https://example.com/list',
  );
  await expect(view.getByRole('listitem')).toHaveCount(2);
  await view.evaluate((el) => {
    (el as HTMLElement & { value: unknown }).value = {
      type: 'doc',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: '<img src=x onerror=alert(1)>' }] },
      ],
    };
  });
  await expect(view.getByTestId('view__base')).toHaveText('<img src=x onerror=alert(1)>');
  await expect(view.locator('img')).toHaveCount(0);
});

test('required, read-only, reset and being moved', async ({ page }) => {
  const host = page.getByTestId('body');
  await page.locator('form').evaluate((form: HTMLFormElement) => form.requestSubmit());
  await expect(page.getByTestId('body__error')).toHaveText('Please fill in this field');
  await box(page).click();
  await page.keyboard.type('abc');
  await expect(page.getByTestId('body__error')).toBeEmpty();
  await host.evaluate((el) => {
    const parent = el.parentElement!;
    el.remove();
    parent.append(el);
  });
  await expect(box(page)).toHaveText('abc');
  await host.evaluate((el) => el.toggleAttribute('readonly', true));
  await expect(box(page)).toHaveAttribute('contenteditable', 'false');
  await expect(page.getByTestId('body__toolbar')).toBeHidden();
  await host.evaluate((el) => el.toggleAttribute('readonly', false));
  await page.locator('form').evaluate((form: HTMLFormElement) => form.reset());
  await expect(box(page)).toHaveText('');
  expect(await value(page)).toBe('');
});

test('works under a strict policy', async ({ page }) => {
  const blocked: string[] = [];
  page.on('console', (message) => {
    if (/Content.Security.Policy|Trusted/i.test(message.text())) blocked.push(message.text());
  });
  await page.route('**/pages/editor.html', async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      // The page itself has a style attribute; the elements do not need it.
      body: (await response.text()).replace(/<main style="[^"]*">/, '<main>'),
      headers: {
        ...response.headers(),
        'content-security-policy':
          "default-src 'self'; script-src 'self'; style-src 'self'; object-src 'none'; base-uri 'none'; require-trusted-types-for 'script'",
      },
    });
  });
  await page.reload();
  await box(page).click();
  await page.keyboard.type('- strict');
  await tool(page, 'Italic').click();
  await expect(box(page).locator('li')).toHaveText('strict');
  await paste(page, '<b>kept</b>');
  await expect(box(page).locator('strong')).toHaveText('kept');
  expect(blocked).toEqual([]);
});

test.describe('tables', () => {
  test('are added, filled with Tab, changed and left', async ({ page }) => {
    await box(page).click();
    await page.keyboard.type('before');
    await tool(page, 'Table').click();
    await expect(box(page).locator('th')).toHaveCount(3);
    await expect(box(page).locator('td')).toHaveCount(6);
    await page.keyboard.type('Day');
    await page.keyboard.press('Tab');
    await page.keyboard.type('Place');
    await page.keyboard.press('Shift+Tab');
    // The cell is selected, so writing replaces what is in it.
    await page.keyboard.type('Days');
    await expect(box(page).locator('th').first()).toHaveText('Days');
    await tool(page, 'Add a row below').click();
    await expect(box(page).locator('tr')).toHaveCount(4);
    await tool(page, 'Add a column after').click();
    await expect(box(page).locator('tr').first().locator('th')).toHaveCount(4);
    await tool(page, 'Delete the column').click();
    await tool(page, 'Delete the row').click();
    await expect(box(page).locator('tr')).toHaveCount(3);
    // A list has no place in a cell, and neither has another table.
    await expect(tool(page, 'Table')).toBeDisabled();
    await expect(tool(page, 'Bulleted list')).toBeDisabled();
    await tool(page, 'Delete the table').click();
    await expect(box(page).locator('table')).toHaveCount(0);
    await expect(tool(page, 'Add a row below')).toHaveCount(0);
    await expect(box(page)).toHaveText('before');
  });

  test('leave a line to write on, and Tab in the last cell leaves the text', async ({ page }) => {
    await box(page).click();
    await tool(page, 'Table').click();
    for (let i = 0; i < 8; i++) await page.keyboard.press('Tab');
    await expect(box(page)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(box(page)).not.toBeFocused();
    await box(page).locator('> p').click();
    await page.keyboard.type('after');
    await expect(box(page).locator('> p')).toHaveText('after');
  });

  test('are pasted without what is not theirs', async ({ page }) => {
    await box(page).click();
    await paste(
      page,
      `<table onclick="hit()" style="position:fixed"><tr><th colspan="2" bgcolor="red">Head</th></tr>
        <tr><td colspan="999999">wide</td></tr><tr><td><ul><li>a</li></ul></td><td><img src="https://a.example/x.png">b</td></tr></table>`,
    );
    await expect(box(page).locator('th')).toHaveText('Head');
    expect(await inner(page)).not.toMatch(/onclick|position|bgcolor|999999|<img src/);
  });
});

test.describe('pictures', () => {
  const PIXEL =
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const rich = (page: Page) => page.getByTestId('rich').getByRole('textbox', { name: 'Page' });
  const button = (page: Page, name: string) =>
    page.getByTestId('rich').getByRole('button', { name, exact: true });
  /** A file on the clipboard or dropped, as from a phone or a folder. */
  const give = (page: Page, kind: 'paste' | 'drop', names: string[], text = '') =>
    rich(page).evaluate(
      (el, { kind, names, pixel, text }) => {
        const data = new DataTransfer();
        for (const name of names)
          data.items.add(
            new File([Uint8Array.from(atob(pixel), (c) => c.charCodeAt(0))], name, {
              type: 'image/png',
            }),
          );
        if (text) data.setData('text/plain', text);
        const box = el.getBoundingClientRect();
        const event =
          kind === 'paste'
            ? new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true })
            : new DragEvent('drop', {
                dataTransfer: data,
                bubbles: true,
                cancelable: true,
                clientX: box.x + 20,
                clientY: box.y + 20,
              });
        const key = kind === 'paste' ? 'clipboardData' : 'dataTransfer';
        Object.defineProperty(event, key, { value: data });
        el.dispatchEvent(event);
        return event.defaultPrevented;
      },
      { kind, names, pixel: PIXEL, text },
    );
  const upload = (page: Page, how: 'ok' | 'fail' | 'bad') =>
    page.getByTestId('rich').evaluate((el, how) => {
      (el as HTMLElement & { upload: unknown }).upload = (file: File) =>
        new Promise((done, stop) =>
          setTimeout(
            () =>
              how === 'fail'
                ? stop(new Error('no'))
                : done(how === 'bad' ? 'javascript:alert(1)' : `https://cdn.example/${file.name}`),
            300,
          ),
        );
    }, how);

  test.beforeEach(({ page }) =>
    page.route('https://*.example/**', (route) =>
      route.fulfill({
        contentType: 'image/svg+xml',
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="60"><path d="M0 0h120v60H0z"/></svg>',
      }),
    ),
  );

  test('have no place unless they are allowed', async ({ page }) => {
    await expect(tool(page, 'Picture')).toHaveCount(0);
    await box(page).click();
    await paste(page, '<p>text</p><img src="https://a.example/x.png" alt="x">');
    await expect(box(page)).toContainText('text');
    await expect(box(page).locator('img[src]')).toHaveCount(0);
  });

  test('are added by address, described, changed and removed', async ({ page }) => {
    await rich(page).click();
    await page.keyboard.type('before');
    await button(page, 'Picture').click();
    const src = page.getByRole('textbox', { name: 'Address of the picture' });
    await expect(src).toBeFocused();
    await src.fill('javascript:alert(1)');
    await src.press('Enter');
    await expect(page.getByTestId('rich').getByRole('alert')).toContainText('https://');
    await src.fill('a.example/cat.png');
    await page.getByRole('textbox', { name: 'What the picture shows' }).fill('A cat');
    await src.press('Enter');
    await expect(src).toHaveCount(0);
    const cat = rich(page).getByRole('img', { name: 'A cat' });
    await expect(cat).toHaveAttribute('src', 'https://a.example/cat.png');
    await page.keyboard.type('after');
    await expect(rich(page)).toContainText('after');
    await cat.click();
    await expect(button(page, 'Picture')).toHaveAttribute('aria-pressed', 'true');
    await button(page, 'Picture').click();
    await page.getByRole('textbox', { name: 'What the picture shows' }).fill('A dog');
    await button(page, 'Apply').click();
    await expect(rich(page).getByRole('img', { name: 'A dog' })).toBeVisible();
    await rich(page).getByRole('img', { name: 'A dog' }).click();
    await button(page, 'Picture').click();
    await button(page, 'Remove').click();
    await expect(rich(page).locator('img[src]')).toHaveCount(0);
  });

  test('are uploaded where they were dropped, in order, while writing goes on', async ({
    page,
  }) => {
    await upload(page, 'ok');
    await rich(page).click();
    await page.keyboard.type('first');
    await page.keyboard.press('Enter');
    await page.keyboard.type('second');
    expect(await give(page, 'drop', ['1.png', '2.png'])).toBe(true);
    await expect(page.getByTestId('rich').getByRole('status')).toHaveText('Uploading the picture');
    await page.keyboard.type(' line');
    await expect(rich(page).locator('img[src]')).toHaveCount(2);
    await page.keyboard.type(' end');
    const kinds = await rich(page).evaluate((el) =>
      [...el.children].map((one) => one.getAttribute('src') ?? one.textContent),
    );
    expect(kinds.slice(0, 3)).toEqual([
      'first',
      'https://cdn.example/1.png',
      'https://cdn.example/2.png',
    ]);
    expect(kinds).toContain('second line end');
    await expect(page.getByTestId('rich').getByRole('status')).toBeEmpty();
  });

  test('from the clipboard and from a file', async ({ page }) => {
    await upload(page, 'ok');
    await rich(page).click();
    await give(page, 'paste', ['shot.png']);
    await expect(rich(page).locator('img[src]')).toHaveCount(1);
    // Office programs send a picture of the text along.
    await give(page, 'paste', ['text.png'], 'words');
    await expect(rich(page)).toContainText('words');
    await button(page, 'Picture').click();
    await page.getByRole('textbox', { name: 'What the picture shows' }).fill('A plan');
    const chooser = page.waitForEvent('filechooser');
    await button(page, 'Choose a file').click();
    await (
      await chooser
    ).setFiles({ name: 'plan.png', mimeType: 'image/png', buffer: Buffer.from(PIXEL, 'base64') });
    await expect(rich(page).getByRole('img', { name: 'A plan' })).toBeVisible();
    await expect(rich(page).locator('img[src]')).toHaveCount(2);
  });

  test('that fail or come back with a bad address say so', async ({ page }) => {
    for (const how of ['fail', 'bad'] as const) {
      await upload(page, how);
      await rich(page).click();
      await give(page, 'paste', ['x.png']);
      await expect(page.getByTestId('rich').getByRole('status')).toContainText('could not');
      await expect(rich(page).locator('img[src]')).toHaveCount(0);
    }
  });

  test('a file dropped without upload does not leave the page', async ({ page }) => {
    await rich(page).click();
    expect(await give(page, 'drop', ['x.png'])).toBe(true);
    await expect(rich(page).locator('img[src]')).toHaveCount(0);
  });
});
