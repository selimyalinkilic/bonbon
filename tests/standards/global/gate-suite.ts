/**
 * Per-element standards gates (PLAN 18.3) for one tag. Each component spec calls
 * `defineGates` with its tag and its `<name>.a11y.ts` contract, so the matrix stays the source.
 * Mode projects (forced-colors, rtl, reflow, contrast-more) run only their own tests.
 */
import { expect, test, type Page } from '@playwright/test';

import {
  focusAppearance,
  focusNotObscured,
  keyboardMap,
  reflow,
  targetSize,
  textSpacing,
  type A11yContract,
} from '../../../tools/standards/lib/index.ts';
import { isFocusable, modeOf, motionProblems, openGate } from './support.ts';

const fail = (label: string, failures: string[]): string => `${label}:\n  ${failures.join('\n  ')}`;

export function defineGates(tag: string, contract: A11yContract): void {
  test.describe(tag, () => {
    test('target size and text spacing', async ({ page }, info) => {
      test.skip(modeOf(info) !== 'default', 'default projects only');
      await openGate(page, tag);
      const size = await targetSize(page);
      const spacing = await textSpacing(page);
      expect([
        ...(size.pass ? [] : [fail('target size', size.failures)]),
        ...(spacing.pass ? [] : [fail('text spacing', spacing.failures)]),
      ]).toEqual([]);
    });

    test('focus appearance: outline at least 2px, 3:1 contrast', async ({ page }, info) => {
      test.skip(modeOf(info) !== 'default', 'default projects only');
      await openGate(page, tag);
      test.skip(!(await isFocusable(page, tag)), 'not focusable');
      const r = await focusAppearance(page, page.locator(tag).first());
      expect(r.failures, fail('focus appearance', r.failures)).toEqual([]);
    });

    test('keyboard map: every checkable key row passes', async ({ page }, info) => {
      test.skip(modeOf(info) !== 'default', 'default projects only');
      await openGate(page, tag);
      test.skip(!(await isFocusable(page, tag)), 'not focusable');
      const r = await keyboardMap(page, page.locator(tag).first(), contract);
      expect(r.failures, fail('keyboard map', r.failures)).toEqual([]);
    });

    test('focus not obscured in a long form', async ({ page }, info) => {
      test.skip(modeOf(info) !== 'default', 'default projects only');
      await openGate(page, tag, { repeat: 40 });
      test.skip(!(await isFocusable(page, tag)), 'not focusable');
      const r = await focusNotObscured(page);
      expect(r.failures, fail('focus not obscured', r.failures)).toEqual([]);
    });

    test('reduced motion: no running animation except opacity', async ({ page }, info) => {
      test.skip(modeOf(info) !== 'default', 'default projects only');
      await openGate(page, tag);
      const problems = await motionProblems(page, tag);
      expect(problems).toEqual([]);
    });

    test('forced colors: focus ring visible, no forced-color-adjust: none', async ({
      page,
    }, info) => {
      test.skip(modeOf(info) !== 'forced-colors', 'forced-colors project only');
      await openGate(page, tag);
      expect(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)).toBe(true);
      const errors: string[] = [];
      if (await isFocusable(page, tag)) {
        const r = await focusAppearance(page, page.locator(tag).first(), { skipContrast: true });
        if (!r.pass) errors.push(fail('focus ring', r.failures));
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

    test('rtl: document is right-to-left and arrow keys flip', async ({ page }, info) => {
      test.skip(modeOf(info) !== 'rtl', 'rtl project only');
      await openGate(page, tag, { mode: 'rtl' });
      expect(await page.evaluate(() => getComputedStyle(document.body).direction)).toBe('rtl');
      test.skip(!(await isFocusable(page, tag)), 'not focusable');
      const r = await keyboardMap(page, page.locator(tag).first(), contract, { rtl: true });
      expect(r.failures, fail('rtl keyboard map', r.failures)).toEqual([]);
    });

    test('reflow: 320 px viewport and 200% root text', async ({ page }, info) => {
      test.skip(modeOf(info) !== 'reflow', 'reflow project only');
      await openGate(page, tag);
      const r = await reflow(page);
      expect(r.failures, fail('reflow', r.failures)).toEqual([]);
    });

    test('contrast more: focusable borders at least 3px', async ({ page }, info) => {
      test.skip(modeOf(info) !== 'contrast-more', 'contrast-more project only');
      await openGate(page, tag);
      expect(await page.evaluate(() => matchMedia('(prefers-contrast: more)').matches)).toBe(true);
      test.skip(!(await isFocusable(page, tag)), 'not focusable');
      const problems = await thinFocusableBorders(page);
      expect(problems).toEqual([]);
    });
  });
}

async function thinFocusableBorders(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = [];
    const selector =
      'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';
    const walk = (rootNode: ParentNode): void => {
      for (const el of rootNode.querySelectorAll('*')) {
        if (el.matches(selector)) {
          const style = getComputedStyle(el);
          if (style.borderBlockStartStyle !== 'none') {
            const w = parseFloat(style.borderBlockStartWidth);
            if (w < 3) out.push(`<${el.localName}> border is ${w}px under prefers-contrast: more`);
          }
        }
        if (el.shadowRoot) walk(el.shadowRoot);
      }
    };
    walk(document);
    return out;
  });
}
