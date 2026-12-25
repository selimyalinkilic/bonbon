import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { build, type BuildEntry } from '../src/build.ts';
import { escapeHtml, html, raw } from '../src/html.ts';

let out = '';
let entries: BuildEntry[] = [];
const read = (file: string) => readFileSync(join(out, file), 'utf8');

before(async () => {
  out = mkdtempSync(join(tmpdir(), 'bonbon-email-'));
  entries = await build({ out });
});
after(() => rmSync(out, { recursive: true, force: true }));

describe('html helper', () => {
  it('escapes interpolations and keeps raw() markup', () => {
    assert.equal(html`<p>${'<b>&"'}</p>`.toString(), '<p>&lt;b&gt;&amp;&quot;</p>');
    assert.equal(html`${raw('<b>x</b>')}`.toString(), '<b>x</b>');
    assert.equal(escapeHtml("'"), '&#39;');
  });
});

describe('built templates', () => {
  it('writes 6 templates x 2 locales as html and txt', () => {
    assert.equal(entries.length, 12);
    for (const e of entries) {
      assert.ok(read(e.htmlFile).startsWith('<!DOCTYPE html>'));
      assert.ok(read(e.textFile).trim().length > 0);
    }
  });

  it('has no Turkish letters left in the English versions', () => {
    for (const e of entries.filter((entry) => entry.locale === 'en')) {
      assert.doesNotMatch(read(e.textFile), /[çğıöşüÇĞİÖŞÜ]/, e.textFile);
    }
  });

  it('passes html-validate, caniemail and the structural warnings', () => {
    for (const e of entries) {
      assert.deepEqual(e.lint.htmlValidate, [], `${e.name}.${e.locale}`);
      assert.deepEqual(e.lint.caniemail, [], `${e.name}.${e.locale}`);
      assert.deepEqual(e.warnings, [], `${e.name}.${e.locale}`);
    }
  });

  it('stays within the 60 KB budget', () => {
    for (const e of entries)
      assert.ok(e.bytes <= 60 * 1024, `${e.name}.${e.locale} is ${e.bytes} B`);
  });

  it('gives every button a VML fallback', () => {
    for (const e of entries) {
      const source = read(e.htmlFile);
      const buttons = (source.match(/class="bb-btn /g) ?? []).length;
      const vml = (source.match(/<!--\[if mso\]><v:roundrect/g) ?? []).length;
      assert.equal(vml, buttons, `${e.name}.${e.locale}`);
    }
  });

  it('carries both dark mode rule sets', () => {
    for (const e of entries) {
      const source = read(e.htmlFile);
      assert.match(source, /@media \(prefers-color-scheme: dark\)/);
      assert.match(source, /\[data-ogsc\] \.bb-ink/);
      assert.match(source, /\[data-ogsb\] \.bb-bg/);
      assert.match(source, /<meta name="color-scheme" content="light dark">/);
    }
  });

  it('uses presentation tables only and none of the forbidden features', () => {
    for (const e of entries) {
      const source = read(e.htmlFile);
      for (const tag of source.match(/<table\b[^>]*>/g) ?? [])
        assert.match(tag, /role="presentation"/, `${e.name}.${e.locale}: ${tag}`);
      assert.doesNotMatch(
        source,
        /<svg|<script|var\(--|display:\s*(flex|grid)|linear\(|box-shadow/,
      );
      assert.match(source, /<h1\b/);
      assert.match(source, /role="article" aria-roledescription="email"/);
    }
  });

  it('localizes the document language', () => {
    for (const e of entries) assert.match(read(e.htmlFile), new RegExp(`<html lang="${e.locale}"`));
  });
});
