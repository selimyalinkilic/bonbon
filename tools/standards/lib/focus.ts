import type { Locator, Page } from '@playwright/test';

import { result, type Result } from './result.ts';

export interface FocusAppearanceOptions {
  /** Minimum outline width in px (2.4.13 asks for 2). */
  minWidth?: number;
  /** Minimum contrast against both adjacent colours. */
  minContrast?: number;
  /** Forced colors: only check that the outline exists (system colours decide the contrast). */
  skipContrast?: boolean;
}

/**
 * WCAG 2.4.7 / 2.4.13: focus the element with focus-visible, then check the computed outline: not
 * `none`, at least minWidth wide, and at least minContrast against the colour inside and outside.
 * A field may draw the ring on the box around its native control: that box is then checked.
 */
export async function focusAppearance(
  page: Page,
  target: Locator,
  options: FocusAppearanceOptions = {},
): Promise<Result> {
  const handle = await target.elementHandle();
  if (!handle) return result(['target not found']);
  const failures = await page.evaluate(
    ({ el, minWidth, minContrast, skipContrast }) => {
      const element = el as HTMLElement;
      element.focus({ focusVisible: true } as FocusOptions);
      let active: Element | null = document.activeElement;
      while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
      if (!active) return ['nothing received focus'];
      const hasOutline = (node: Element) => {
        const css = getComputedStyle(node);
        return css.outlineStyle !== 'none' && parseFloat(css.outlineWidth) > 0;
      };
      // An item that takes the focus itself shows the ring on its box in the shadow root.
      if (!hasOutline(active) && active.shadowRoot)
        active = [...active.shadowRoot.querySelectorAll('*')].find(hasOutline) ?? active;
      if (!hasOutline(active))
        for (let box = active.parentElement; box; box = box.parentElement)
          if (hasOutline(box) && box.matches(':focus-within')) {
            active = box;
            break;
          }

      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 1;
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
      const rgba = (color: string): [number, number, number, number] => {
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = '#000';
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 1, 1);
        const d = ctx.getImageData(0, 0, 1, 1).data;
        return [d[0]!, d[1]!, d[2]!, d[3]! / 255];
      };
      const parentOf = (node: Element): Element | null =>
        node.parentElement ?? (node.getRootNode() as ShadowRoot).host ?? null;
      const backgroundBehind = (from: Element | null): [number, number, number] => {
        const layers: [number, number, number, number][] = [];
        for (let n = from; n; n = parentOf(n)) {
          const c = rgba(getComputedStyle(n).backgroundColor);
          if (c[3] > 0) layers.push(c);
          if (c[3] === 1) break;
        }
        let out: [number, number, number] = [255, 255, 255];
        for (const c of layers.reverse())
          out = [0, 1, 2].map((i) => c[i]! * c[3] + out[i]! * (1 - c[3])) as [
            number,
            number,
            number,
          ];
        return out;
      };
      const luminance = (c: number[]): number => {
        const lin = c.map((v) => {
          const s = v / 255;
          return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * lin[0]! + 0.7152 * lin[1]! + 0.0722 * lin[2]!;
      };
      const contrast = (a: number[], b: number[]): number => {
        const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
        return (hi! + 0.05) / (lo! + 0.05);
      };

      const style = getComputedStyle(active);
      const problems: string[] = [];
      const width = parseFloat(style.outlineWidth);
      if (style.outlineStyle === 'none' || !(width > 0)) {
        return [
          `<${active.localName}> has no focus outline (outline-style: ${style.outlineStyle})`,
        ];
      }
      if (width < minWidth) problems.push(`outline is ${width}px, needs at least ${minWidth}px`);
      if (!skipContrast) {
        const ring = rgba(style.outlineColor);
        const offset = parseFloat(style.outlineOffset) || 0;
        const outside = backgroundBehind(parentOf(active));
        const inside = offset > 0 ? outside : backgroundBehind(active);
        const ringRgb = [0, 1, 2].map((i) => ring[i]! * ring[3] + outside[i]! * (1 - ring[3]));
        for (const [name, bg] of [
          ['outside', outside],
          ['inside', inside],
        ] as const) {
          const ratio = contrast(ringRgb, bg);
          if (ratio < minContrast)
            problems.push(
              `outline contrast ${ratio.toFixed(2)}:1 against ${name} colour, needs ${minContrast}:1`,
            );
        }
      }
      return problems;
    },
    {
      el: handle,
      minWidth: options.minWidth ?? 2,
      minContrast: options.minContrast ?? 3,
      skipContrast: options.skipContrast ?? false,
    },
  );
  return result(failures);
}

export interface FocusNotObscuredOptions {
  /** Upper bound of Tab presses. */
  max?: number;
  /** Runs before tabbing, e.g. to open three toasts. */
  prepare?: (page: Page) => Promise<void>;
}

/** WCAG 2.4.11: tab through the page; the centre of what shows of every focused element must be hit-testable on it. */
export async function focusNotObscured(
  page: Page,
  options: FocusNotObscuredOptions = {},
): Promise<Result> {
  await options.prepare?.(page);
  const failures: string[] = [];
  const seen = new Set<string>();
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  for (let i = 0; i < (options.max ?? 60); i++) {
    await page.keyboard.press('Tab');
    // Firefox scrolls the newly focused element into view a frame or more after the key event, so
    // measuring right away can see it still outside the viewport. Wait until scrolling settles.
    await page.evaluate(async () => {
      const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
      let last = `${window.scrollX},${window.scrollY}`;
      for (let stable = 0, i = 0; stable < 2 && i < 30; i++) {
        await frame();
        const now = `${window.scrollX},${window.scrollY}`;
        stable = now === last ? stable + 1 : 0;
        last = now;
      }
    });
    const state = await page.evaluate(() => {
      let active: Element | null = document.activeElement;
      while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
      if (!active || active === document.body) return { done: true as const };
      const rect = active.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      // Firefox and WebKit scroll until a part of the element shows, native ones too, and 2.4.11
      // asks for no more: look at the middle of that part.
      const y = (Math.max(rect.top, 0) + Math.min(rect.bottom, window.innerHeight)) / 2;
      const deepHits = (root: Document | ShadowRoot): Element[] => {
        const hits = root.elementsFromPoint(x, y);
        const first = hits[0];
        // A shadow root reports its own host when the point misses its content: stop there.
        if (first?.shadowRoot && first.shadowRoot.elementsFromPoint(x, y)[0] !== first)
          return [...deepHits(first.shadowRoot), ...hits];
        return hits;
      };
      const hit = deepHits(document)[0];
      const inside = (outer: Node, node: Node | null): boolean => {
        for (let n: Node | null = node; n; n = n.parentNode ?? (n as ShadowRoot).host ?? null)
          if (n === outer) return true;
        return false;
      };
      const name = `<${active.localName}${active.getAttribute('part') ? ` part="${active.getAttribute('part')}"` : ''}>`;
      // WebKit can answer with the host of the field instead of the field: that covers nothing.
      const ok =
        hit !== undefined &&
        (hit === active || inside(active, hit) || (hit.shadowRoot !== null && inside(hit, active)));
      const covering = hit
        ? `<${hit.localName}${hit.id ? `#${hit.id}` : ''}>`
        : 'nothing (outside the viewport)';
      return { done: false as const, ok, name, covering, key: `${name}@${Math.round(rect.top)}` };
    });
    if (state.done) break;
    if (seen.has(state.key)) break;
    seen.add(state.key);
    if (!state.ok) failures.push(`${state.name} is covered by ${state.covering} when focused`);
  }
  return result(failures);
}
