/** What a hostile text may not do, without a browser; the editor itself is in tests/e2e. */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { isSafeHref, parseContent } from '../src/schema.js';

const doc = (...content: unknown[]) => ({ type: 'doc', content });
const p = (...content: unknown[]) => ({ type: 'paragraph', content });
const linked = (href: unknown) =>
  doc(p({ type: 'text', text: 'x', marks: [{ type: 'link', attrs: { href } }] }));

describe('addresses', () => {
  it('allows the web, mail, phone and the same site', () => {
    for (const href of ['https://a.b/c?d#e', 'HTTP://a.b', 'mailto:a@b.c', 'tel:+90', '/a', '#a'])
      assert.ok(isSafeHref(href), href);
  });

  it('refuses everything that runs or hides', () => {
    for (const href of [
      'javascript:alert(1)',
      'JaVaScRiPt:alert(1)',
      ' javascript:alert(1)',
      'java\nscript:alert(1)',
      'java\tscript:alert(1)',
      '\u0001javascript:alert(1)',
      'data:text/html,<script>alert(1)</script>',
      'vbscript:x',
      'blob:https://a.b/c',
      'file:///etc/passwd',
      '//evil.example',
      '/\\evil.example',
      '/\t/evil.example',
      '',
      null,
      { toString: () => 'https://a.b' },
    ]) {
      assert.equal(isSafeHref(href), false, String(href));
      assert.equal(parseContent(linked(href)), undefined, String(href));
    }
  });
});

describe('parseContent', () => {
  it('gives back an allowed text, also from a string', () => {
    const text = linked('https://a.b');
    const back: unknown = JSON.parse(JSON.stringify(parseContent(JSON.stringify(text))));
    assert.deepEqual(back, text);
  });

  it('refuses nodes, marks and attributes it does not know', () => {
    for (const value of [
      doc({ type: 'iframe', attrs: { src: 'https://a.b' } }),
      doc({ type: 'html', content: '<img src=x onerror=alert(1)>' }),
      doc(p({ type: 'text', text: 'x', marks: [{ type: 'style' }] })),
      doc({ type: 'heading', attrs: { level: '2 onclick=x' }, content: [] }),
      doc({ type: 'heading', attrs: { level: 1 } }),
      doc({ type: 'list_item', content: [p()] }),
      doc({ type: 'code_block', content: [{ type: 'text', text: 'x', marks: [{ type: 'em' }] }] }),
      doc({ type: 'constructor' }),
      doc({ type: '__proto__' }),
      p(),
      '{',
      'null',
      null,
      42,
      [],
    ])
      assert.equal(parseContent(value), undefined, JSON.stringify(value));
  });

  it('drops attributes that are not in the schema', () => {
    const value = doc({ type: 'paragraph', attrs: { onclick: 'x' }, style: 'x', content: [] });
    assert.doesNotMatch(JSON.stringify(parseContent(value)), /onclick|style/);
  });

  it('survives a text that is nested without end', () => {
    const deep = '{"type":"blockquote","content":['.repeat(50_000);
    assert.equal(parseContent(`{"type":"doc","content":[${deep}`), undefined);
    let value: unknown = p();
    for (let i = 0; i < 50_000; i++) value = { type: 'blockquote', content: [value] };
    assert.equal(parseContent(doc(value)), undefined);
  });
});
