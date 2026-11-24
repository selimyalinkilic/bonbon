import type { Page } from '@playwright/test';

import { result, type Result } from './result.ts';

export interface ReflowOptions {
  /** Viewport 320x256 equals 1280x1024 at 400 percent zoom. */
  width?: number;
  height?: number;
  /** Root font size in percent for the second pass. */
  fontScale?: number;
}

/** WCAG 1.4.10 / 1.4.4: no horizontal scroll and no clipped text at 320px and at 200% text. */
export async function reflow(page: Page, options: ReflowOptions = {}): Promise<Result> {
  const { width = 320, height = 256, fontScale = 200 } = options;
  const original = page.viewportSize();
  const failures: string[] = [];
  await page.setViewportSize({ width, height });
  for (const scale of [100, fontScale]) {
    const found = await page.evaluate((fontPercent) => {
      const all = (root: ParentNode): Element[] => {
        const out: Element[] = [];
        const walk = (r: ParentNode): void => {
          for (const el of r.querySelectorAll('*')) {
            out.push(el);
            if (el.shadowRoot) walk(el.shadowRoot);
          }
        };
        walk(root);
        return out;
      };
      const root = document.documentElement;
      const previous = root.style.fontSize;
      root.style.fontSize = `${fontPercent}%`;
      const problems: string[] = [];
      if (root.scrollWidth > root.clientWidth + 1) {
        problems.push(`horizontal scroll (${root.scrollWidth} > ${root.clientWidth})`);
      }
      for (const el of all(document)) {
        const hasText = [...el.childNodes].some(
          (n) => n.nodeType === 3 && (n.textContent ?? '').trim() !== '',
        );
        if (!hasText) continue;
        // A 1px box is the visually-hidden pattern (screen-reader text), not clipped content.
        const box = el.getBoundingClientRect();
        if (box.width <= 1 && box.height <= 1) continue;
        const style = getComputedStyle(el);
        const clips = (v: string): boolean => v === 'hidden' || v === 'clip';
        if (clips(style.overflowY) && el.scrollHeight > el.clientHeight + 1) {
          problems.push(`clipped text in <${el.localName}> (height)`);
        }
        if (
          clips(style.overflowX) &&
          el.scrollWidth > el.clientWidth + 1 &&
          style.textOverflow !== 'ellipsis'
        ) {
          problems.push(`clipped text in <${el.localName}> (width)`);
        }
      }
      root.style.fontSize = previous;
      return problems;
    }, scale);
    failures.push(...found.map((f) => `${scale}%: ${f}`));
  }
  if (original) await page.setViewportSize(original);
  return result(failures);
}
