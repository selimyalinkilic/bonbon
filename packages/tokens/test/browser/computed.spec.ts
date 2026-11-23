import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import themesCss from '../../dist/themes.css?raw';
import tokensCss from '../../dist/tokens.css?raw';
import source from '../../../../design/tokens.json' with { type: 'json' };

interface Named {
  name: string;
  value: { light: string; dark: string } | string | number;
}
const colors = Object.fromEntries(
  (source.color.tokens as Named[]).map((c) => [c.name, (c.value as { light: string }).light]),
);
const darkColors = Object.fromEntries(
  (source.color.tokens as Named[]).map((c) => [c.name, (c.value as { dark: string }).dark]),
);
const hexToRgb = (hex: string) => {
  const n = Number.parseInt(hex.slice(1), 16);
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
};
/** Converts a computed CSS time (seconds or milliseconds) to milliseconds. */
const toMs = (time: string) =>
  time.endsWith('ms') ? Number.parseFloat(time) : Number.parseFloat(time) * 1000;

beforeAll(() => {
  const style = document.createElement('style');
  style.textContent = `${tokensCss}\n${themesCss}`;
  document.head.append(style);
});

const roots: HTMLElement[] = [];
function root(attrs: Record<string, string> = {}, parent: HTMLElement = document.body) {
  const el = document.createElement('div');
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  parent.append(el);
  roots.push(el);
  return el;
}
/** A probe element carrying one declaration, read back through getComputedStyle. */
function probe(parent: HTMLElement, declarations: string, text = '') {
  const el = document.createElement('div');
  el.setAttribute('style', declarations);
  el.textContent = text;
  parent.append(el);
  return getComputedStyle(el);
}
afterEach(() => {
  for (const el of roots.splice(0)) el.remove();
});

describe('accent attribute maps to --bb-accent and --bb-on-accent', () => {
  for (const accent of ['lilac', 'mint', 'peach', 'sky', 'butter', 'pink']) {
    it(`data-accent="${accent}" paints the pastel and keeps on-pastel text`, () => {
      const host = root({ 'data-theme': 'light', 'data-accent': accent });
      const fill = probe(host, 'background-color: var(--bb-accent); color: var(--bb-on-accent)');
      expect(fill.backgroundColor).toBe(hexToRgb(colors[accent]!));
      expect(fill.color).toBe(hexToRgb(colors['on-pastel']!));
    });
  }
});

describe('motion attribute maps to duration, distance and stagger', () => {
  const cases = [
    { motion: 'mechanical', dur: 420, distance: '8px', stagger: 40 },
    { motion: 'soft', dur: 750, distance: '8px', stagger: 60 },
    { motion: 'calm', dur: 300, distance: '4px', stagger: 25 },
  ];
  for (const c of cases) {
    it(`data-motion="${c.motion}"`, () => {
      const host = root({ 'data-theme': 'light', 'data-motion': c.motion });
      const s = probe(
        host,
        'transition-duration: var(--bb-dur); margin-top: var(--bb-distance); transition-delay: var(--bb-stagger)',
      );
      expect(toMs(s.transitionDuration)).toBeCloseTo(c.dur, 3);
      expect(s.marginTop).toBe(c.distance);
      expect(toMs(s.transitionDelay)).toBeCloseTo(c.stagger, 3);
    });
  }

  it('data-motion="reduced" removes travel and keeps a short fade', () => {
    const host = root({ 'data-theme': 'light', 'data-motion': 'reduced' });
    const s = probe(
      host,
      'transition-duration: var(--bb-dur); margin-top: var(--bb-distance); transition-delay: var(--bb-stagger); transition-duration: var(--bb-dur-fade)',
    );
    expect(s.marginTop).toBe('0px');
    expect(toMs(s.transitionDelay)).toBe(0);
    expect(toMs(s.transitionDuration)).toBeCloseTo(120, 3);
  });
});

describe('radius and depth attributes', () => {
  const radius = [
    { value: 'square', px: '0px' },
    { value: 'soft', px: '10px' },
    { value: 'round', px: '15px' },
  ];
  for (const r of radius) {
    it(`data-radius="${r.value}" scales border radius`, () => {
      const host = root({ 'data-theme': 'light', 'data-radius': r.value });
      const s = probe(host, 'border-top-left-radius: calc(10px * var(--bb-radius-scale))');
      expect(s.borderTopLeftRadius).toBe(r.px);
    });
  }

  const depth = [
    { value: 'flat', px: '0px' },
    { value: 'low', px: '2px' },
    { value: 'base', px: '4px' },
    { value: 'deep', px: '6px' },
  ];
  for (const d of depth) {
    it(`data-depth="${d.value}" sets the offset and the rest shadow`, () => {
      const host = root({ 'data-theme': 'light', 'data-depth': d.value });
      const s = probe(host, 'width: var(--bb-depth); box-shadow: var(--bb-shadow-rest)');
      expect(s.width).toBe(d.px);
      if (d.value === 'deep') {
        expect(s.boxShadow).toContain(`6px 6px 0px 0px`);
        expect(s.boxShadow).toContain(hexToRgb(colors.line!));
      }
    });
  }
});

describe('nested data-theme flips its subtree in both directions', () => {
  it('dark subtree inside a light page keeps background and text dark', () => {
    const page = root({ 'data-theme': 'light' });
    const inner = root({ 'data-theme': 'dark' }, page);
    const grandchild = document.createElement('div');
    inner.append(grandchild);
    const outerBg = probe(page, 'background-color: var(--bb-bg); color: var(--bb-ink)');
    const innerBg = probe(inner, 'background-color: var(--bb-bg); color: var(--bb-ink)');
    const deep = getComputedStyle(grandchild);
    const deepProbe = probe(grandchild, 'background-color: var(--bb-bg); color: var(--bb-ink)');

    expect(getComputedStyle(inner).colorScheme).toBe('dark');
    expect(outerBg.backgroundColor).toBe(hexToRgb(colors.bg!));
    expect(outerBg.color).toBe(hexToRgb(colors.ink!));
    expect(innerBg.backgroundColor).toBe(hexToRgb(darkColors.bg!));
    expect(innerBg.color).toBe(hexToRgb(darkColors.ink!));
    expect(deep.colorScheme).toBe('dark');
    expect(deepProbe.backgroundColor).toBe(hexToRgb(darkColors.bg!));
    expect(deepProbe.color).toBe(hexToRgb(darkColors.ink!));
  });

  it('light subtree inside a dark page keeps background and text light', () => {
    const page = root({ 'data-theme': 'dark' });
    const inner = root({ 'data-theme': 'light' }, page);
    const outerBg = probe(page, 'background-color: var(--bb-bg); color: var(--bb-ink)');
    const innerBg = probe(inner, 'background-color: var(--bb-bg); color: var(--bb-ink)');

    expect(getComputedStyle(page).colorScheme).toBe('dark');
    expect(getComputedStyle(inner).colorScheme).toBe('light');
    expect(outerBg.backgroundColor).toBe(hexToRgb(darkColors.bg!));
    expect(outerBg.color).toBe(hexToRgb(darkColors.ink!));
    expect(innerBg.backgroundColor).toBe(hexToRgb(colors.bg!));
    expect(innerBg.color).toBe(hexToRgb(colors.ink!));
  });
});
