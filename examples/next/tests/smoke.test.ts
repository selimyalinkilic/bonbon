import assert from 'node:assert/strict';
import { type ChildProcess, spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { after, before, describe, it } from 'node:test';

import { type Browser, chromium } from '@playwright/test';

/**
 * Proof for the Next.js example (WP-30): the server HTML carries Declarative Shadow DOM, the page
 * hydrates without a console warning, the cookie theme is applied on the server, and the toast and
 * dialog flow works. Run after `next build` (the `test` script does both).
 */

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
  server = spawn('pnpm', ['exec', 'next', 'start', '-H', '127.0.0.1', '-p', String(port)], {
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
  it('renders every used element with a shadow root (Declarative Shadow DOM)', async () => {
    const page = await html();
    for (const tag of [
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
    ]) {
      const open = page.indexOf(`<${tag}`);
      assert.ok(open >= 0, `${tag} is not in the HTML`);
      const shadow = page.indexOf('shadowrootmode="open"', open);
      const close = page.indexOf(`</${tag}>`, open);
      assert.ok(shadow > open && shadow < close, `${tag} has no shadow root in the server HTML`);
    }
  });

  it('does not write event handlers into the HTML', async () => {
    const page = await html();
    assert.doesNotMatch(page, /\sonclick=/i);
    assert.doesNotMatch(page, /function\s*\(\)\s*\{/);
  });

  it('applies the theme cookie on the server and drops an unknown value', async () => {
    assert.match(await html({ cookie: 'bb-theme=dark' }), /<html[^>]*data-theme="dark"/);
    assert.match(await html(), /<html[^>]*data-theme="system"/);
    const response = await fetch(base, { headers: { cookie: 'bb-theme=hack' } });
    assert.match(response.headers.get('set-cookie') ?? '', /bb-theme=;/);
    assert.match(await response.text(), /<html[^>]*data-theme="system"/);
  });
});

describe('in the browser', () => {
  it('hydrates without console warnings or errors and runs the toast and dialog flow', async () => {
    const context = await browser.newContext();
    const page = await context.newPage();
    const problems: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error' || m.type() === 'warning') problems.push(`${m.type()}: ${m.text()}`);
    });
    page.on('pageerror', (e) => problems.push(`pageerror: ${e}`));
    await page.goto(base);
    await page.waitForFunction(
      () => customElements.get('bb-button') && customElements.get('bb-dialog'),
    );

    await page.click('[data-testid=save]');
    await page.waitForSelector('bb-toast');
    await page.click('[data-testid=delete]');
    await page.waitForFunction(() => document.querySelector('bb-dialog')?.hasAttribute('open'));
    await page.click('[data-testid=confirm-delete]');
    await page.waitForFunction(() => !document.querySelector('bb-dialog')?.hasAttribute('open'));
    assert.equal(await page.locator('bb-toast').count(), 2);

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
