import assert from 'node:assert/strict';
import { type ChildProcess, spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { after, before, describe, it } from 'node:test';

import { type Browser, chromium } from '@playwright/test';

/**
 * Proof for the Nuxt example (WP-30). Nuxt is tier B: the server sends the elements as light DOM
 * placeholders (no Declarative Shadow DOM) and they upgrade in the browser. This checks the server
 * HTML, the cookie theme, that the page hydrates without a Vue or console warning, that every
 * element upgrades, and that the toast and dialog flow works. Run after `nuxt build`.
 */

const TAGS = [
  'bb-button',
  'bb-card',
  'bb-tabs',
  'bb-select',
  'bb-switch',
  'bb-checkbox',
  'bb-input',
  'bb-progress',
  'bb-badge',
  'bb-dialog',
  'bb-theme-toggle',
  'bb-toast-region',
];

let server: ChildProcess;
let browser: Browser;
let base = '';

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.listen(0, '127.0.0.1', () => {
      const address = probe.address();
      probe.close(() =>
        typeof address === 'object' && address ? resolve(address.port) : reject(),
      );
    });
  });
}

async function waitFor(url: string): Promise<void> {
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // Not listening yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`${url} did not come up`);
}

before(async () => {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  server = spawn('node', ['.output/server/index.mjs'], {
    env: { ...process.env, NITRO_HOST: '127.0.0.1', NITRO_PORT: String(port) },
    stdio: 'ignore',
  });
  await waitFor(base);
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
  server?.kill();
});

const html = async (headers: Record<string, string> = {}) =>
  (await fetch(base, { headers })).text();

describe('server output', () => {
  it('sends every used element as a placeholder tag, ready to upgrade', async () => {
    const page = await html();
    for (const tag of TAGS) assert.ok(page.includes(`<${tag}`), `${tag} is not in the server HTML`);
    // The stylesheet is linked, not inlined: it must carry the `:not(:defined)` size placeholders.
    const href = /<link rel="stylesheet" href="([^"]+)"/.exec(page)?.[1];
    assert.ok(href, 'no stylesheet is linked');
    assert.match(await (await fetch(new URL(href, base))).text(), /:not\(:defined\)/);
  });

  it('does not write event handlers into the HTML', async () => {
    assert.doesNotMatch(await html(), /\sonclick=/i);
  });

  it('applies the theme cookie on the server and ignores an unknown value', async () => {
    assert.match(await html({ cookie: 'bb-theme=dark' }), /<html[^>]*data-theme="dark"/);
    assert.match(await html(), /<html[^>]*data-theme="system"/);
    assert.match(await html({ cookie: 'bb-theme=hack' }), /<html[^>]*data-theme="system"/);
  });
});

describe('in the browser', () => {
  it('hydrates without warnings, upgrades every element and runs the toast and dialog flow', async () => {
    const context = await browser.newContext();
    const page = await context.newPage();
    const problems: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error' || m.type() === 'warning') problems.push(`${m.type()}: ${m.text()}`);
    });
    page.on('pageerror', (e) => problems.push(`pageerror: ${e}`));
    await page.goto(base);
    await page.waitForFunction((tags) => tags.every((t) => customElements.get(t)), TAGS);

    const upgraded = await page.evaluate(
      (tags) => tags.filter((t) => !document.querySelector(t)?.shadowRoot),
      TAGS,
    );
    assert.deepEqual(upgraded, [], 'elements that did not upgrade');

    await page.click('[data-testid=save]');
    await page.waitForSelector('bb-toast');
    await page.click('[data-testid=delete]');
    await page.waitForFunction(() => document.querySelector('bb-dialog')?.hasAttribute('open'));
    await page.click('[data-testid=confirm-delete]');
    await page.waitForFunction(() => !document.querySelector('bb-dialog')?.hasAttribute('open'));
    assert.equal(await page.locator('bb-toast').count(), 2);

    // Closing with Escape must reach the page state, or the dialog cannot be opened a second time.
    await page.click('[data-testid=delete]');
    await page.waitForFunction(() => document.querySelector('bb-dialog')?.hasAttribute('open'));
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('bb-dialog')?.hasAttribute('open'));
    await page.click('[data-testid=delete]');
    await page.waitForFunction(() => document.querySelector('bb-dialog')?.hasAttribute('open'));
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('bb-dialog')?.hasAttribute('open'));

    await page.evaluate(() =>
      document.querySelector('bb-theme-toggle')?.shadowRoot?.querySelector('button')?.click(),
    );
    await page.waitForFunction(() => document.cookie.includes('bb-theme='));
    const cookie = (await context.cookies()).find((c) => c.name === 'bb-theme')?.value;
    assert.equal(await page.locator('html').getAttribute('data-theme'), cookie);

    assert.deepEqual(problems, []);
    await context.close();
  });
});
