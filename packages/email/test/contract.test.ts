import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, describe, it, type TestContext } from 'node:test';
import { build, LOCALES, type BuildEntry } from '../src/build.ts';
import { strings } from '../src/templates/strings.ts';

/**
 * Output contract for every template x locale: file snapshots, layout rules,
 * dark-mode selector pairs and the expected language. Complements email.test.ts.
 * Refresh snapshots only after reviewing the diff:
 *   pnpm -F @bonbon-ui/email exec tsx --test --test-update-snapshots test/contract.test.ts
 */

const SNAPSHOTS = fileURLToPath(new URL('./__snapshots__/', import.meta.url));
const asIs = { serializers: [(value: string) => value] };

let out = '';
let entries: BuildEntry[] = [];
const read = (file: string) => readFileSync(join(out, file), 'utf8');

before(async () => {
  out = mkdtempSync(join(tmpdir(), 'bonbon-email-contract-'));
  entries = await build({ out });
});
after(() => rmSync(out, { recursive: true, force: true }));

const label = (e: BuildEntry) => `${e.name}.${e.locale}`;
const snapshotPath = (e: BuildEntry, ext: 'html' | 'txt') =>
  join(SNAPSHOTS, `${e.name}.${e.locale}.${ext}`);

/** Body of the first prefers-color-scheme: dark block, without its braces. */
function darkBlock(source: string): string | undefined {
  const match = source.match(/@media \(prefers-color-scheme: dark\) \{\n([\s\S]*?)\n\}/);
  return match?.[1];
}

describe('template snapshots', () => {
  it('matches the HTML snapshot of every template x locale', (t: TestContext) => {
    for (const e of entries)
      t.assert.fileSnapshot(read(e.htmlFile), snapshotPath(e, 'html'), asIs);
  });

  it('matches the plain text snapshot of every template x locale', (t: TestContext) => {
    for (const e of entries)
      t.assert.fileSnapshot(read(e.textFile), snapshotPath(e, 'txt'), asIs);
  });
});

describe('layout contract', () => {
  it('uses div only for the hidden preheader, the article wrapper and text-only boxes, never for columns', () => {
    for (const e of entries) {
      const divs = read(e.htmlFile).match(/<div\b[^>]*>/g) ?? [];
      assert.ok(divs.length > 0, label(e));
      for (const tag of divs) {
        const preheader = /display:none/.test(tag);
        const wrapper = /role="article"/.test(tag);
        // Text-only box (the one-time code); it must not carry layout styles.
        const textBox = /class="bb-code\b/.test(tag) && !/width|float|display:\s*(flex|grid|inline-block)/.test(tag);
        assert.ok(preheader || wrapper || textBox, `${label(e)}: ${tag}`);
      }
    }
  });

  it('never puts a filled cell behind a rounded component, which paints a square halo at its corners', () => {
    // The Outlook-only VML and the [if !mso] markers sit in comments; the clients that draw the
    // radius see the cell directly around the component.
    const haloed = /<td\b[^>]*\bbgcolor=[^>]*>\s*<[a-z]+\b[^>]*class="[^"]*\bbb-(?:btn|badge|card)\b/;
    for (const e of entries) {
      const source = read(e.htmlFile).replace(/<!--[\s\S]*?-->/g, '');
      assert.doesNotMatch(source, haloed, label(e));
    }
  });

  it('keeps the content column at 600px and every table presentational', () => {
    for (const e of entries) {
      const source = read(e.htmlFile);
      assert.match(source, /max-width:600px/, label(e));
      for (const tag of source.match(/<table\b[^>]*>/g) ?? [])
        assert.match(tag, /role="presentation"/, `${label(e)}: ${tag}`);
    }
  });
});

describe('dark mode contract', () => {
  it('lists every colour class in the prefers-color-scheme block', () => {
    for (const e of entries) {
      const block = darkBlock(read(e.htmlFile));
      assert.ok(block, `${label(e)} has no prefers-color-scheme: dark block`);
      for (const cls of ['.bb-bg', '.bb-ink'])
        assert.ok(block.includes(cls), `${label(e)} dark block misses ${cls}`);
    }
  });

  it('never lets dark mode recolour text inside a pastel card: no bb-ink class under bb-onpastel', () => {
    for (const e of entries) {
      const source = read(e.htmlFile).replace(/<!--[\s\S]*?-->/g, '');
      // From each pastel cell to the end of its table; a bb-ink there would turn light in dark mode.
      for (const m of source.matchAll(/<td class="bb-onpastel"[^>]*>([\s\S]*?)<\/td>\s*<\/tr>\s*<\/table>/g))
        assert.doesNotMatch(m[1] ?? '', /\bbb-ink2?\b/, `${label(e)}: light text on a pastel fill`);
    }
  });

  it('mirrors each dark colour class with a data-ogsc or data-ogsb selector', () => {
    for (const e of entries) {
      const source = read(e.htmlFile);
      const block = darkBlock(source) ?? '';
      const classes = [...block.matchAll(/^\.(bb-[a-z0-9-]+)\s*\{/gm)].map((m) => m[1] ?? '');
      assert.ok(classes.length > 0, label(e));
      for (const cls of classes) {
        const isText = cls.startsWith('bb-ink') || cls === 'bb-line';
        const selector = isText ? `[data-ogsc] .${cls}` : `[data-ogsb] .${cls}`;
        assert.ok(source.includes(`${selector} {`), `${label(e)} misses ${selector}`);
      }
    }
  });
});

describe('locale contract', () => {
  it('puts the unsubscribe copy of its own locale in the plain text output', () => {
    for (const e of entries) {
      const text = read(e.textFile);
      const own = strings[e.locale].common.unsubscribe;
      assert.ok(text.includes(own), `${label(e)} misses "${own}"`);
    }
  });

  it('keeps the other locale out of each output', () => {
    for (const e of entries) {
      const other = LOCALES.find((l) => l !== e.locale);
      assert.ok(other);
      const foreign = strings[other].common.unsubscribe;
      assert.ok(!read(e.textFile).includes(foreign), `${label(e)} leaks "${foreign}"`);
      assert.ok(!read(e.htmlFile).includes(foreign), `${label(e)} leaks "${foreign}" in HTML`);
    }
  });

  it('sets the document language and the email wrapper language', () => {
    for (const e of entries) {
      const source = read(e.htmlFile);
      assert.match(source, new RegExp(`<html lang="${e.locale}"`), label(e));
      assert.match(source, new RegExp(`role="article"[^>]*lang="${e.locale}"`), label(e));
    }
  });
});
