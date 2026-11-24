import type { Page } from '@playwright/test';

import { result, type Result } from './result.ts';

export interface TargetSizeOptions {
  /** Minimum size in CSS px (WCAG 2.5.8 AA: 24). */
  min?: number;
}

/**
 * WCAG 2.5.8: every focusable part is at least min x min, or passes the spacing exception (a
 * circle of min diameter centred on it touches no other target and no other undersized circle).
 */
export async function targetSize(page: Page, options: TargetSizeOptions = {}): Promise<Result> {
  const failures = await page.evaluate((min) => {
    const selector =
      'a[href], button, input:not([type="hidden"]), select, textarea, summary, [tabindex]:not([tabindex="-1"]), [role="button"], [role="switch"], [role="checkbox"], [role="radio"], [role="tab"]';
    const targets: { name: string; rect: DOMRect }[] = [];
    const walk = (root: ParentNode): void => {
      for (const el of root.querySelectorAll('*')) {
        if (el.matches(selector) && !(el as HTMLInputElement).disabled) {
          const style = getComputedStyle(el);
          const rect = el.getBoundingClientRect();
          // Inline links inside a sentence are exempt; hidden things have no box.
          if (
            rect.width === 0 ||
            rect.height === 0 ||
            style.visibility === 'hidden' ||
            style.display === 'inline'
          )
            continue;
          const part = el.getAttribute('part');
          targets.push({ name: `<${el.localName}${part ? ` part="${part}"` : ''}>`, rect });
        }
        if (el.shadowRoot) walk(el.shadowRoot);
      }
    };
    walk(document);

    const problems: string[] = [];
    const radius = min / 2;
    const dist = (px: number, py: number, r: DOMRect): number => {
      const dx = Math.max(r.left - px, 0, px - r.right);
      const dy = Math.max(r.top - py, 0, py - r.bottom);
      return Math.hypot(dx, dy);
    };
    targets.forEach((t, i) => {
      if (t.rect.width >= min && t.rect.height >= min) return;
      const cx = t.rect.left + t.rect.width / 2;
      const cy = t.rect.top + t.rect.height / 2;
      const crowded = targets.some((o, j) => {
        if (i === j) return false;
        if (dist(cx, cy, o.rect) < radius) return true;
        const small = o.rect.width < min || o.rect.height < min;
        if (!small) return false;
        const ox = o.rect.left + o.rect.width / 2;
        const oy = o.rect.top + o.rect.height / 2;
        return Math.hypot(cx - ox, cy - oy) < min;
      });
      if (crowded) {
        problems.push(
          `${t.name} is ${Math.round(t.rect.width)}x${Math.round(t.rect.height)} and has no spacing exception`,
        );
      }
    });
    return problems;
  }, options.min ?? 24);
  return result(failures);
}
