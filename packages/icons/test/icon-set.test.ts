/**
 * Icon set contract for `@bonbon-ui/icons` (built output in `dist/`).
 * Run: `pnpm --filter @bonbon-ui/icons build && tsx --test test/*.test.ts` from `packages/icons`.
 *
 * Aliases (`success`, `warning`, `error`) are temporary names; they are covered in their own
 * `geçici takma ad` block and are excluded from every per-icon check below.
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

// The allow-list lives next to the SVGO guard; the test does not keep a second copy.
// @ts-expect-error -- plain .mjs module without type declarations
import { ALLOWED_ATTRIBUTES, ALLOWED_ELEMENTS } from '../scripts/bonbon-guard.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, '..', 'dist');
const KEBAB = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const ROOT_EXTRA = new Set(['xmlns']);
const FORBIDDEN = new Set(['class', 'style', 'transform', 'id']);

interface Manifest {
  count: number;
  icons: { name: string }[];
  aliases: { name: string; of: string }[];
}

const manifest = JSON.parse(readFileSync(join(dist, 'icons.json'), 'utf8')) as Manifest;
const names = manifest.icons.map((i) => i.name);
const aliasNames = manifest.aliases.map((a) => a.name);

interface Tag {
  name: string;
  attrs: Record<string, string>;
}

/** Every start tag of an SVG document, with its attributes (SVGO output: no comments, no CDATA). */
function tags(svg: string): Tag[] {
  const out: Tag[] = [];
  for (const m of svg.matchAll(/<([a-zA-Z][\w:-]*)((?:\s+[\w:-]+="[^"]*")*)\s*\/?>/g)) {
    const attrs: Record<string, string> = {};
    for (const a of (m[2] ?? '').matchAll(/([\w:-]+)="([^"]*)"/g)) attrs[a[1]!] = a[2]!;
    out.push({ name: m[1]!, attrs });
  }
  return out;
}

/** Inner markup of the root `<svg>`. */
const inner = (svg: string): string => /^<svg\b[^>]*>([\s\S]*)<\/svg>\s*$/.exec(svg)?.[1] ?? '';

const svgOf = (name: string): string => readFileSync(join(dist, 'svg', `${name}.svg`), 'utf8');

const violations = (svg: string): string[] => {
  const problems: string[] = [];
  const all = tags(svg);
  all.forEach((tag, index) => {
    const isRoot = index === 0;
    if (!ALLOWED_ELEMENTS.has(tag.name)) problems.push(`element <${tag.name}>`);
    for (const [attr, value] of Object.entries(tag.attrs)) {
      if (FORBIDDEN.has(attr)) problems.push(`<${tag.name}> ${attr}`);
      else if (!ALLOWED_ATTRIBUTES.has(attr) && !(isRoot && ROOT_EXTRA.has(attr)))
        problems.push(`<${tag.name}> attribute ${attr}`);
      if (attr === 'fill' && value !== 'none') problems.push(`<${tag.name}> fill=${value}`);
      if (attr === 'stroke' && value !== 'currentColor' && value !== 'none')
        problems.push(`<${tag.name}> stroke=${value}`);
    }
  });
  return problems;
};

describe('icon set: manifest and files', () => {
  it('icons.json count matches the listed icons and the svg files', () => {
    assert.equal(manifest.count, names.length);
    const files = readdirSync(join(dist, 'svg'))
      .filter((f) => f.endsWith('.svg'))
      .map((f) => f.slice(0, -4))
      .sort();
    assert.deepEqual(files, [...names].sort());
  });

  it('every icon name is unique and kebab-case', () => {
    assert.equal(new Set(names).size, names.length);
    for (const n of names) assert.match(n, KEBAB, `"${n}" is not kebab-case`);
  });

  it('each icon has a generated module and type declaration', () => {
    for (const n of names) {
      assert.ok(readFileSync(join(dist, 'icons', `${n}.js`), 'utf8').includes(`name: "${n}"`));
      assert.ok(readFileSync(join(dist, 'icons', `${n}.d.ts`), 'utf8').includes(`"${n}"`));
    }
  });
});

describe('icon set: svg contract', () => {
  for (const n of names) {
    it(`${n}: viewBox 0 0 24 24, allow-list only, no fixed colors or forbidden attributes`, () => {
      const svg = svgOf(n);
      const root = tags(svg)[0]!;
      assert.equal(root.name, 'svg');
      assert.equal(root.attrs['viewBox'], '0 0 24 24');
      assert.deepEqual(violations(svg), []);
    });

    it(`${n}: one stroke colour (currentColor), round caps and joins, stroke-width 2.5`, () => {
      const root = tags(svgOf(n))[0]!;
      assert.equal(root.attrs['fill'], 'none');
      assert.equal(root.attrs['stroke'], 'currentColor');
      assert.equal(root.attrs['stroke-width'], '2.5');
      assert.equal(root.attrs['stroke-linecap'], 'round');
      assert.equal(root.attrs['stroke-linejoin'], 'round');
    });

    it(`${n}: shapes carry no width/height of their own and draw something`, () => {
      const body = inner(svgOf(n));
      assert.ok(body.trim().length > 0, 'empty body');
      assert.ok(!/\s(width|height)="/.test(body));
    });
  }
});

describe('icon set: sprite and modules stay in sync', () => {
  const sprite = readFileSync(join(dist, 'sprite.svg'), 'utf8');
  const symbols = [
    ...sprite.matchAll(/<symbol id="([^"]+)" viewBox="([^"]+)">([\s\S]*?)<\/symbol>/g),
  ];

  it('sprite has one symbol per icon in icons.json', () => {
    assert.equal(symbols.length, manifest.count);
    assert.deepEqual(symbols.map((s) => s[1]).sort(), names.map((n) => `bb-${n}`).sort());
  });

  it('every symbol uses viewBox 0 0 24 24 and the same drawing as its svg file', () => {
    for (const [, id, viewBox, body] of symbols) {
      const name = id!.slice(3);
      assert.equal(viewBox, '0 0 24 24', id);
      const g = /^<g ([^>]*)>([\s\S]*)<\/g>$/.exec(body!);
      assert.ok(g, `${id}: body is not one stroke group`);
      assert.equal(
        g![1],
        'fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"',
        id,
      );
      assert.equal(g![2], inner(svgOf(name)), `${id}: drawing differs from svg/${name}.svg`);
    }
  });

  it('every module body equals its svg drawing', () => {
    for (const n of names) {
      const mod = readFileSync(join(dist, 'icons', `${n}.js`), 'utf8');
      const body = /body: (".*")\s*\}/.exec(mod)?.[1];
      assert.ok(body, `${n}.js has no body`);
      assert.equal(JSON.parse(body!), inner(svgOf(n)), `${n}.js differs from svg/${n}.svg`);
    }
  });

  it('index exports one named export per icon, plus the aliases', () => {
    const index = readFileSync(join(dist, 'index.js'), 'utf8');
    for (const n of [...names, ...aliasNames]) {
      const camel = `icon${n
        .split('-')
        .map((p) => p[0]!.toUpperCase() + p.slice(1))
        .join('')}`;
      assert.ok(index.includes(`export { default as ${camel} }`), camel);
    }
  });
});

describe('icon set: mutation guard', () => {
  it('the allow-list rejects a hard-coded fill (checked on a string, the build test covers files)', () => {
    const bad =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path fill="#000" d="M0 0h4"/></svg>';
    assert.ok(violations(bad).some((v) => v.includes('fill=#000')));
  });
});

describe('geçici takma ad (temporary aliases)', () => {
  it('success, warning and error point to existing drawn icons', () => {
    const want = { success: 'circle-check', warning: 'alert', error: 'circle-x' };
    for (const [alias, target] of Object.entries(want)) {
      const entry = manifest.aliases.find((a) => a.name === alias);
      assert.equal(entry?.of, target, `${alias}`);
      assert.ok(names.includes(target), target);
    }
  });

  it('aliases have no svg file of their own and are not counted as drawn icons', () => {
    for (const alias of aliasNames) {
      assert.ok(!names.includes(alias), alias);
      assert.throws(() => svgOf(alias));
    }
    assert.equal(manifest.count, names.length);
  });
});
