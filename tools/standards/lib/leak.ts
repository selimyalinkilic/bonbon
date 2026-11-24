import type { Page } from '@playwright/test';

import { result, type Result } from './result.ts';

export interface LeakSnapshot {
  styles: Record<string, Record<string, string>>;
  adoptedStyleSheets: number;
  styleSheets: number;
  head: string[];
}

/** Computed style of the base elements, adopted sheets and `<head>` children (PLAN 18.1: no leakage). */
export async function leakSnapshot(page: Page): Promise<LeakSnapshot> {
  return page.evaluate(() => {
    const names = ['html', 'body', 'h1', 'p', 'a', 'button', 'input', 'dialog'];
    // Layout-dependent properties differ between probes without any style leak.
    const volatile = new Set([
      'width',
      'height',
      'inline-size',
      'block-size',
      'perspective-origin',
      'transform-origin',
    ]);
    const probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none';
    document.body.append(probe);
    const styles: Record<string, Record<string, string>> = {};
    for (const name of names) {
      const el =
        name === 'html'
          ? document.documentElement
          : name === 'body'
            ? document.body
            : probe.appendChild(document.createElement(name));
      const computed = getComputedStyle(el);
      const record: Record<string, string> = {};
      for (const prop of computed)
        if (!volatile.has(prop)) record[prop] = computed.getPropertyValue(prop);
      styles[name] = record;
    }
    probe.remove();
    return {
      styles,
      adoptedStyleSheets: document.adoptedStyleSheets.length,
      styleSheets: document.styleSheets.length,
      head: [...document.head.children].map((c) => c.outerHTML),
    };
  });
}

/** Differences between two snapshots, as readable lines. */
export function compareLeak(before: LeakSnapshot, after: LeakSnapshot): string[] {
  const out: string[] = [];
  for (const name of Object.keys(before.styles)) {
    const a = before.styles[name]!;
    const b = after.styles[name] ?? {};
    for (const prop of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (a[prop] !== b[prop]) out.push(`${name} { ${prop}: ${a[prop]} -> ${b[prop]} }`);
    }
  }
  if (before.adoptedStyleSheets !== after.adoptedStyleSheets) {
    out.push(
      `document.adoptedStyleSheets ${before.adoptedStyleSheets} -> ${after.adoptedStyleSheets}`,
    );
  }
  if (before.styleSheets !== after.styleSheets)
    out.push(`document.styleSheets ${before.styleSheets} -> ${after.styleSheets}`);
  if (JSON.stringify(before.head) !== JSON.stringify(after.head))
    out.push('document.head children changed');
  return out;
}

/** Snapshot, dynamically import `moduleUrl` in the page, snapshot again, compare. */
export async function checkLeak(page: Page, moduleUrl: string): Promise<Result> {
  const before = await leakSnapshot(page);
  await page.evaluate((url) => import(/* @vite-ignore */ url), moduleUrl);
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );
  return result(compareLeak(before, await leakSnapshot(page)));
}
