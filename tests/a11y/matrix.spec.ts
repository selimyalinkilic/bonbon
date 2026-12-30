/**
 * Accessibility matrix (T-32) over the Storybook Patterns, served from the built
 * `apps/storybook/storybook-static` by this file (run `pnpm build` first).
 *
 * - axe (WCAG 2.2 A/AA) for every pattern x light and dark x three accents x two depths;
 * - a full-page keyboard tour per pattern and theme: Tab visits only visible elements, each shows
 *   a focus indicator, and focus does not get trapped;
 * - a forced-colors smoke test: with Windows High Contrast emulated every pattern renders, logs
 *   nothing, and its controls keep a visible boundary.
 */
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join, normalize, resolve } from 'node:path';

import AxeBuilder from '@axe-core/playwright';
import { type Page, test } from '@playwright/test';

import { expect } from '../../packages/testing/src/main.js';

const root = resolve(import.meta.dirname, '..', '..', 'apps/storybook/storybook-static');
const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

const patterns = ['dialog-confirm', 'form', 'settings-panel', 'toast-flow'] as const;
const themes = ['light', 'dark'] as const;
const accents = ['lilac', 'butter', 'pink'] as const;
const depths = ['flat', 'deep'] as const;
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

let server: Server;
let base = '';

test.beforeAll(async () => {
  if (!existsSync(join(root, 'iframe.html'))) throw new Error('run `pnpm build` first');
  server = createServer((req, res) => {
    const file = normalize(join(root, new URL(req.url ?? '/', 'http://x').pathname));
    if (!file.startsWith(root) || !existsSync(file) || !statSync(file).isFile()) {
      res.statusCode = 404;
      res.end();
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

/** Open a pattern story with the given toolbar globals and wait until it is upgraded. */
async function openPattern(
  page: Page,
  pattern: string,
  globals: { theme: string; accent?: string; depth?: string },
): Promise<void> {
  const g = `theme:${globals.theme};accent:${globals.accent ?? 'lilac'};depth:${globals.depth ?? 'base'};motion:reduced`;
  await page.goto(
    `${base}/iframe.html?id=patterns-${pattern}--default&viewMode=story&globals=${g}`,
  );
  await page.waitForSelector('#storybook-root > *');
  await page.evaluate(async () => {
    const tags = new Set<string>();
    for (const el of document.querySelectorAll('*'))
      if (el.localName.includes('-')) tags.add(el.localName);
    await Promise.all([...tags].map((tag) => customElements.whenDefined(tag)));
    // Let every element finish its first render (nested ones included) before anything is read.
    for (let pass = 0; pass < 3; pass++) {
      const hosts = [...document.querySelectorAll('*')].filter((el) => el.localName.includes('-'));
      await Promise.all(
        hosts.map((el) => (el as { updateComplete?: Promise<unknown> }).updateComplete),
      );
    }
    await document.fonts.ready;
  });
}

/**
 * Run axe. Storybook's own a11y addon runs axe in the same page when a story renders, and axe
 * refuses to start twice at once; only that error is retried, any other one is real.
 */
async function runAxe(page: Page) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await new AxeBuilder({ page }).withTags(tags).analyze();
    } catch (error) {
      if (attempt >= 10 || !String(error).includes('Axe is already running')) throw error;
      await page.waitForTimeout(300);
    }
  }
}

for (const pattern of patterns) {
  for (const theme of themes) {
    for (const accent of accents) {
      for (const depth of depths) {
        test(`axe: ${pattern} (${theme}, ${accent}, ${depth}) has no WCAG 2.2 AA violations`, async ({
          page,
        }) => {
          await openPattern(page, pattern, { theme, accent, depth });
          const { violations } = await runAxe(page);
          const summary = violations.map(
            (v) =>
              `${v.id} (${v.impact ?? 'n/a'}): ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
          );
          expect(summary).toEqual([]);
        });
      }
    }
  }
}

interface Stop {
  label: string;
  visible: boolean;
  indicator: boolean;
}

/** The element that has focus, looking through open shadow roots, and whether it shows a ring. */
function activeStop(page: Page): Promise<Stop | null> {
  return page.evaluate(() => {
    let el: Element | null = document.activeElement;
    if (!el || el === document.body) return null;
    while (el.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
    const rect = el.getBoundingClientRect();
    const css = getComputedStyle(el);
    // The ring is on the element or, for a field, on the box around the native control.
    let outline = false;
    for (let node: Element | null = el; node && !outline; node = node.parentElement) {
      const ring = getComputedStyle(node);
      outline = ring.outlineStyle !== 'none' && parseFloat(ring.outlineWidth) > 0;
    }
    const shadow = css.boxShadow !== 'none';
    const host = (el.getRootNode() as ShadowRoot).host;
    const hostCss = host ? getComputedStyle(host) : undefined;
    const hostRing =
      !!hostCss &&
      ((hostCss.outlineStyle !== 'none' && parseFloat(hostCss.outlineWidth) > 0) ||
        hostCss.boxShadow !== 'none');
    const id =
      el.getAttribute('data-testid') ??
      el.getAttribute('aria-label') ??
      el.textContent?.trim().slice(0, 24);
    return {
      label: `${host ? host.localName + ' > ' : ''}${el.localName}${id ? ` "${id}"` : ''}`,
      visible: rect.width > 0 && rect.height > 0,
      indicator: outline || shadow || hostRing,
    };
  });
}

for (const pattern of patterns) {
  for (const theme of themes) {
    test(`keyboard tour: ${pattern} (${theme}) reaches visible, ringed stops and does not trap`, async ({
      page,
      browserName,
    }) => {
      test.skip(
        process.platform === 'darwin' &&
          !process.env['PW_TEST_CONNECT_WS_ENDPOINT'] &&
          browserName === 'webkit',
        'macOS WebKit does not Tab to buttons by default (Option+Tab); Linux WebKit, also in a container, does',
      );
      await openPattern(page, pattern, { theme });
      const stops: Stop[] = [];
      let leftThePage = false;
      for (let i = 0; i < 60; i++) {
        await page.keyboard.press('Tab');
        const stop = await activeStop(page);
        if (!stop) {
          leftThePage = true;
          break;
        }
        // A stop seen before means the focus order cycled back to the start.
        if (stops.some((s) => s.label === stop.label)) {
          leftThePage = true;
          break;
        }
        stops.push(stop);
      }
      expect(stops.length, 'the pattern has focusable controls').toBeGreaterThan(0);
      expect(leftThePage, 'focus leaves the pattern or cycles within 60 Tab presses').toBe(true);
      expect(stops.filter((s) => !s.visible).map((s) => s.label)).toEqual([]);
      expect(stops.filter((s) => !s.indicator).map((s) => s.label)).toEqual([]);
    });
  }
}

test.describe('forced colors (Windows High Contrast)', () => {
  test.use({ colorScheme: 'light', forcedColors: 'active' });
  for (const pattern of patterns) {
    test(`${pattern} renders with visible control boundaries`, async ({ page, browserName }) => {
      test.skip(browserName === 'webkit', 'WebKit has no forced-colors emulation');
      const problems: string[] = [];
      page.on('console', (m) => {
        if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text());
      });
      page.on('pageerror', (e) => problems.push(String(e)));
      await openPattern(page, pattern, { theme: 'light' });
      expect(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)).toBe(true);
      const bare = await page.evaluate(() => {
        const edge = (el: Element) => {
          const css = getComputedStyle(el);
          const border = ['Top', 'Right', 'Bottom', 'Left'].some(
            (side) =>
              css.getPropertyValue(`border-${side.toLowerCase()}-style`) !== 'none' &&
              parseFloat(css.getPropertyValue(`border-${side.toLowerCase()}-width`)) > 0,
          );
          return border || (css.outlineStyle !== 'none' && parseFloat(css.outlineWidth) > 0);
        };
        /** A control has a boundary when it, or anything in its shadow root, draws an edge. */
        const hasBoundary = (el: Element) =>
          edge(el) || [...(el.shadowRoot?.querySelectorAll('*') ?? [])].some(edge);
        const controls = [
          ...document.querySelectorAll(
            'bb-button, bb-input, bb-select, bb-switch, bb-checkbox, bb-radio, bb-segmented, bb-theme-toggle, bb-textarea, bb-number-field, bb-combobox, bb-masked-input, bb-password-input, bb-pin-input, bb-phone-input, bb-country-select, bb-tag-input, bb-date-picker, bb-color-picker, bb-file-drop, button, input, select, textarea',
          ),
        ].filter((el) => el.getBoundingClientRect().width > 0);
        const out = controls.filter((el) => !hasBoundary(el)).map((el) => el.localName);
        return out;
      });
      // Chromium paints a Canvas plate behind forced text, even when the element has a Highlight
      // background, so HighlightText disappears on it. `forced-color-adjust: none` on the block that
      // holds the text turns the plate off; on an inline wrapper it has no effect.
      const unreadable = await page.evaluate(() => {
        const probe = document.createElement('span');
        probe.style.color = 'HighlightText';
        document.body.append(probe);
        const highlightText = getComputedStyle(probe).color;
        probe.remove();
        const out: string[] = [];
        const visit = (root: Document | ShadowRoot) => {
          for (const el of root.querySelectorAll('*')) {
            if (el.shadowRoot) visit(el.shadowRoot);
            if (
              ![...el.childNodes].some(
                (n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim(),
              ) &&
              !(el instanceof HTMLSlotElement && el.assignedNodes().length > 0)
            )
              continue;
            if (getComputedStyle(el).color !== highlightText) continue;
            let block: Element = el;
            while (/^(inline|contents)$/.test(getComputedStyle(block).display)) {
              const parent = block.parentElement ?? (block.getRootNode() as ShadowRoot).host;
              if (!parent) break;
              block = parent;
            }
            if (getComputedStyle(block).getPropertyValue('forced-color-adjust') === 'none')
              continue;
            out.push(
              `${(el.getRootNode() as ShadowRoot).host?.localName ?? 'page'} > ${el.localName}`,
            );
          }
        };
        visit(document);
        return [...new Set(out)];
      });
      expect(unreadable, 'HighlightText hidden by the forced-colors text plate').toEqual([]);
      expect(bare, 'controls with no border or outline in forced colors').toEqual([]);
      expect(problems).toEqual([]);
    });
  }
});
