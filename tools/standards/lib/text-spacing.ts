import type { Page } from '@playwright/test';

import { result, type Result } from './result.ts';

/** WCAG 1.4.12 values: line-height 1.5, paragraphs 2em, letters 0.12em, words 0.16em. */
export const TEXT_SPACING_CSS =
  '*, *::before, *::after { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-block-end: 2em !important; }';

/** Inject the 1.4.12 spacing into the page and every open shadow root; fail on new clipping or overlap. */
export async function textSpacing(page: Page): Promise<Result> {
  const failures = await page.evaluate((cssText) => {
    const roots = (): ParentNode[] => {
      const out: ParentNode[] = [document];
      const walk = (r: ParentNode): void => {
        for (const el of r.querySelectorAll('*')) {
          if (el.shadowRoot) {
            out.push(el.shadowRoot);
            walk(el.shadowRoot);
          }
        }
      };
      walk(document);
      return out;
    };
    const elements = (): Element[] => roots().flatMap((r) => [...r.querySelectorAll('*')]);
    const measure = (): {
      clipped: Set<string>;
      boxes: { key: string; rect: DOMRect; node: Node }[];
    } => {
      const clipped = new Set<string>();
      const boxes: { key: string; rect: DOMRect; node: Node }[] = [];
      elements().forEach((el, index) => {
        const style = getComputedStyle(el);
        const clips = (v: string): boolean => v === 'hidden' || v === 'clip';
        // A 1px box is the visually-hidden pattern (screen-reader text): nobody sees it overlap.
        const box = el.getBoundingClientRect();
        if (box.width <= 1 && box.height <= 1 && style.display !== 'contents') return;
        const hasText = [...el.childNodes].some(
          (n) => n.nodeType === 3 && (n.textContent ?? '').trim() !== '',
        );
        if (
          hasText &&
          ((clips(style.overflowY) && el.scrollHeight > el.clientHeight + 1) ||
            (clips(style.overflowX) && el.scrollWidth > el.clientWidth + 1))
        ) {
          clipped.add(`${index}:<${el.localName}>`);
        }
        for (const node of el.childNodes) {
          if (node.nodeType !== 3 || (node.textContent ?? '').trim() === '') continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          const rect = range.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0)
            boxes.push({ key: `${index}:<${el.localName}>`, rect, node });
        }
      });
      return { clipped, boxes };
    };
    const overlaps = (boxes: { key: string; rect: DOMRect }[]): Set<string> => {
      const out = new Set<string>();
      for (let i = 0; i < boxes.length; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i]!.rect;
          const b = boxes[j]!.rect;
          const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (w > 2 && h > 2) out.add(`${boxes[i]!.key} overlaps ${boxes[j]!.key}`);
        }
      }
      return out;
    };

    const before = measure();
    const beforeOverlap = overlaps(before.boxes);
    const sheets = roots().map((r) => {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(cssText);
      const target = r as Document | ShadowRoot;
      target.adoptedStyleSheets = [...target.adoptedStyleSheets, sheet];
      return { target, sheet };
    });
    const after = measure();
    const problems: string[] = [];
    for (const key of after.clipped)
      if (!before.clipped.has(key)) problems.push(`clipped text in ${key}`);
    for (const key of overlaps(after.boxes)) if (!beforeOverlap.has(key)) problems.push(key);
    for (const { target, sheet } of sheets) {
      target.adoptedStyleSheets = target.adoptedStyleSheets.filter((s) => s !== sheet);
    }
    return problems;
  }, TEXT_SPACING_CSS);
  return result(failures);
}
