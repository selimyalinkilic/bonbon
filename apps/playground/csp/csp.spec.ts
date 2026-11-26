/**
 * WP-52 acceptance: both CSP pages render every element with 0 `securitypolicyviolation`
 * events, and the SSR page fails when the inlined theme-init no longer matches the committed hash.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { expect, test, type Page } from '@playwright/test';

import { cspViolations } from '../../../tools/standards/lib/csp.ts';
import { CLIENT_POLICY, sha256 } from '../../../tools/standards/server.ts';
import { elementsOf, REPO_ROOT } from './server.ts';

const coreDist = join(REPO_ROOT, 'packages/core/dist');
const tags = elementsOf(
  JSON.parse(readFileSync(join(coreDist, 'custom-elements.json'), 'utf8')) as Parameters<
    typeof elementsOf
  >[0],
).map((e) => e.tag);

/** Problems per tag: undefined, empty shadow root, not updated, or rendered twice. */
async function renderProblems(page: Page): Promise<string[]> {
  return page.evaluate(async (list) => {
    await Promise.all(list.map((t) => customElements.whenDefined(t)));
    const out: string[] = [];
    for (const tag of list) {
      const el = document.querySelector(tag) as
        (HTMLElement & { updateComplete?: Promise<unknown>; hasUpdated?: boolean }) | null;
      if (!el) {
        out.push(`${tag}: missing from page`);
        continue;
      }
      await el.updateComplete;
      if (!el.hasUpdated) out.push(`${tag}: never updated`);
      const root = el.shadowRoot;
      if (!root || root.childNodes.length === 0) out.push(`${tag}: empty shadow root`);
      else if (root.querySelectorAll('[part~="base"]').length > 1)
        out.push(`${tag}: rendered twice (hydration failed)`);
    }
    return out;
  }, tags);
}

function watchConsole(page: Page): string[] {
  const messages: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error' || /hydrat|mismatch|trusted/i.test(msg.text()))
      messages.push(`console ${msg.type()}: ${msg.text()}`);
  });
  return messages;
}

test('policies match the standards gate and the committed theme-init hash', async () => {
  const csp = (await import(pathToFileURL(join(coreDist, 'ssr/csp.js')).href)) as {
    contentSecurityPolicy(): string;
    styleHashes(html: string): string[];
    themeInitScriptHash: string;
  };
  const { themeInitScript } = (await import(
    pathToFileURL(join(coreDist, 'theme/theme-init.js')).href
  )) as { themeInitScript: string };
  expect(csp.contentSecurityPolicy()).toBe(CLIENT_POLICY);
  expect(csp.themeInitScriptHash).toBe(sha256(themeInitScript));
  expect(
    csp.styleHashes('<style>a{}</style><template><style>a{}</style><style>b{}</style></template>'),
  ).toEqual([sha256('a{}'), sha256('b{}')]);
  // One byte changes the hash.
  expect(sha256(themeInitScript.replace('bb-theme', 'bb-themf'))).not.toBe(csp.themeInitScriptHash);
});

for (const name of ['client', 'ssr'] as const) {
  test(`${name} page: 0 CSP violations, every element renders and works`, async ({ page }) => {
    const consoleErrors = watchConsole(page);
    const csp = await cspViolations(page, `/csp/${name}.html`);
    expect(csp.failures).toEqual([]);
    expect(await renderProblems(page)).toEqual([]);

    const button = page.locator('bb-button').first();
    if (tags.includes('bb-button')) {
      await button.evaluate((el) =>
        el.addEventListener('click', () => el.setAttribute('data-clicked', '')),
      );
      await button.click();
      await expect(button).toHaveAttribute('data-clicked', '');
    }
    expect(consoleErrors).toEqual([]);
  });
}

test('ssr page fails when theme-init changes without regenerating the hash', async ({ page }) => {
  const csp = await cspViolations(page, '/csp/ssr.html?mutate=theme-init');
  expect(csp.failures.some((f) => f.startsWith('script-src'))).toBe(true);
});
