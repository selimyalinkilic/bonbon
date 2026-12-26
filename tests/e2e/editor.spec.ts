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
  await page.keyboard.press('End');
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
