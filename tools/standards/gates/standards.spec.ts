/**
 * Standards gates for real elements (PLAN addendum 18.3), data-driven from the manifest and each
 * element's `<name>.a11y` contract. Keyboard-only: no pointer calls (lint-enforced).
 * Mode projects (forced-colors, rtl, reflow, contrast-more) run only their own checks.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { expect, test, type Page } from '@playwright/test';

import type { Cem } from '../cem-to-html-validate.ts';
import {
  checkLeak,
  cspViolations,
  focusAppearance,
  focusNotObscured,
  keyboardMap,
  reflow,
  targetSize,
  textSpacing,
  type A11yContract,
} from '../lib/index.ts';
import { tagsOf } from '../pages.ts';

const root = resolve(import.meta.dirname, '..', '..', '..');
const coreDist = join(root, 'packages/core/dist');
const cem = JSON.parse(readFileSync(join(coreDist, 'custom-elements.json'), 'utf8')) as Cem;

const wanted = (process.env['BONBON_STANDARDS_TAG'] ?? '').replace(/^(?!bb-)(.+)$/, 'bb-$1');
const tags = tagsOf(cem).filter((t) => !wanted || t === wanted);

async function contractOf(tag: string): Promise<A11yContract> {
  const name = tag.replace(/^bb-/, '');
  const file = join(coreDist, `components/${name}/${name}.a11y.js`);
  if (!existsSync(file)) return {};
  return ((await import(pathToFileURL(file).href)) as { a11y: A11yContract }).a11y;
}

/** True when focusing the host puts focus on or inside it. */
async function isFocusable(page: Page, tag: string): Promise<boolean> {
  return page
    .locator(tag)
    .first()
    .evaluate((host) => {
      (host as HTMLElement).focus();
      let active: Element | null = document.activeElement;
      while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
      const inside =
        active === host || host.contains(active) || (host.shadowRoot?.contains(active) ?? false);
      (active as HTMLElement | null)?.blur();
      return inside && active !== document.body;
    });
}

const fail = (label: string, r: { failures: string[] }): string =>
  `${label}:\n  ${r.failures.join('\n  ')}`;

for (const tag of tags) {
  test.describe(tag, () => {
    test.beforeEach(async ({ page }, info) => {
      const mode = (info.project.metadata as { mode?: string }).mode;
      const q = mode === 'rtl' ? '?dir=rtl' : '';
      await page.goto(`/__page/${tag}.html${q}`);
      await page.waitForFunction((t) => customElements.get(t) !== undefined, tag);
      await page.evaluate(() => document.fonts.ready);
    });

    test('default: target size, focus appearance, text spacing, keyboard map', async ({
      page,
    }, info) => {
      test.skip(
        (info.project.metadata as { mode?: string }).mode !== 'default',
        'default projects only',
      );
      const errors: string[] = [];
      const size = await targetSize(page);
      if (!size.pass) errors.push(fail('target size', size));
      const spacing = await textSpacing(page);
      if (!spacing.pass) errors.push(fail('text spacing', spacing));
      if (await isFocusable(page, tag)) {
        const focus = await focusAppearance(page, page.locator(tag).first());
        if (!focus.pass) errors.push(fail('focus appearance', focus));
        const keys = await keyboardMap(page, page.locator(tag).first(), await contractOf(tag));
        if (!keys.pass) errors.push(fail('keyboard map', keys));
      }
      expect(errors, errors.join('\n')).toEqual([]);
    });

    test('default: focus not obscured in a long form', async ({ page }, info) => {
      test.skip(
        (info.project.metadata as { mode?: string }).mode !== 'default',
        'default projects only',
      );
      test.skip(!(await isFocusable(page, tag)), 'not focusable');
      await page.goto(`/__page/${tag}.html?repeat=40`);
      await page.waitForFunction((t) => customElements.get(t) !== undefined, tag);
      const r = await focusNotObscured(page);
      expect(r.failures).toEqual([]);
    });

    test('default: no global leakage on import', async ({ page }, info) => {
      test.skip(
        (info.project.metadata as { mode?: string }).mode !== 'default',
        'default projects only',
      );
      await page.goto('/fixtures/pages/leak/index.html');
      const r = await checkLeak(page, '/dist/cdn/bonbon.js');
      expect(r.failures).toEqual([]);
    });

    test('default: CSP and Trusted Types (client page, SSR page)', async ({ page }, info) => {
      test.skip(
        (info.project.metadata as { mode?: string }).mode !== 'default',
        'default projects only',
      );
      const client = await cspViolations(page, `/csp-client/__page/${tag}.html`);
      const ssr = await cspViolations(page, `/csp-ssr/__ssr/${tag}.html`);
      expect([
        ...client.failures.map((f) => `client: ${f}`),
        ...ssr.failures.map((f) => `ssr: ${f}`),
      ]).toEqual([]);
    });

    test('forced colors: focus ring visible, no forced-color-adjust: none', async ({
      page,
    }, info) => {
      test.skip(
        (info.project.metadata as { mode?: string }).mode !== 'forced-colors',
        'forced-colors project only',
      );
      expect(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)).toBe(true);
      const errors: string[] = [];
      if (await isFocusable(page, tag)) {
        const r = await focusAppearance(page, page.locator(tag).first(), { skipContrast: true });
        if (!r.pass) errors.push(fail('focus ring', r));
      }
      errors.push(
        ...(await page.evaluate(() => {
          // An active row in the system colors for it (Highlight, HighlightText) is what the mode asks for.
          const probe = document.body.appendChild(document.createElement('span'));
          probe.style.cssText = 'forced-color-adjust: none; color: HighlightText';
          const chosen = getComputedStyle(probe).color;
          probe.remove();
          const out: string[] = [];
          const walk = (rootNode: ParentNode): void => {
            for (const el of rootNode.querySelectorAll('*')) {
              const style = getComputedStyle(el);
              if (style.forcedColorAdjust === 'none' && style.color !== chosen)
                out.push(`<${el.localName}> sets forced-color-adjust: none`);
              if (el.shadowRoot) walk(el.shadowRoot);
            }
          };
          walk(document);
          return out;
        })),
      );
      expect(errors, errors.join('\n')).toEqual([]);
    });

    test('rtl: arrow keys flip, document is right-to-left', async ({ page }, info) => {
      test.skip((info.project.metadata as { mode?: string }).mode !== 'rtl', 'rtl project only');
      expect(await page.evaluate(() => getComputedStyle(document.body).direction)).toBe('rtl');
      if (await isFocusable(page, tag)) {
        const r = await keyboardMap(page, page.locator(tag).first(), await contractOf(tag), {
          rtl: true,
        });
        expect(r.failures).toEqual([]);
      }
    });

    test('reflow: 320 px and 200% text', async ({ page }, info) => {
      test.skip(
        (info.project.metadata as { mode?: string }).mode !== 'reflow',
        'reflow project only',
      );
      const r = await reflow(page);
      expect(r.failures).toEqual([]);
    });

    test('contrast more: borders of focusable parts are at least 3px', async ({ page }, info) => {
      test.skip(
        (info.project.metadata as { mode?: string }).mode !== 'contrast-more',
        'contrast-more project only',
      );
      expect(await page.evaluate(() => matchMedia('(prefers-contrast: more)').matches)).toBe(true);
      test.skip(!(await isFocusable(page, tag)), 'not focusable');
      const problems = await page.evaluate(() => {
        const out: string[] = [];
        const selector =
          'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';
        const walk = (rootNode: ParentNode): void => {
          for (const el of rootNode.querySelectorAll('*')) {
            if (el.matches(selector)) {
              const style = getComputedStyle(el);
              if (style.borderBlockStartStyle !== 'none') {
                const w = parseFloat(style.borderBlockStartWidth);
                if (w < 3)
                  out.push(`<${el.localName}> border is ${w}px under prefers-contrast: more`);
              }
            }
            if (el.shadowRoot) walk(el.shadowRoot);
          }
        };
        walk(document);
        return out;
      });
      expect(problems).toEqual([]);
    });
  });
}
