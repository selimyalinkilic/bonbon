import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { loadElements } from '../scripts/cem.ts';
import { mdx, renderComponentPage, renderTestContractPage } from '../scripts/pages.ts';
import { skillFrontMatter, skillProblems, turkishText } from '../scripts/verify-pages.ts';
import { demos } from '../src/demos/index.ts';

const here = dirname(fileURLToPath(import.meta.url));
const skill = readFileSync(
  resolve(here, '../../../packages/core/skills/bonbon-ui/SKILL.md'),
  'utf8',
);

test('mdx escapes braces and angle brackets outside code spans only', () => {
  assert.equal(mdx('a {b} <c> `{d}`'), 'a &#123;b&#125; &#60;c&#62; `{d}`');
});

test('every element has a live demo and a generated page with its tag', () => {
  const elements = loadElements();
  assert.ok(elements.length >= 18);
  for (const el of elements) {
    assert.ok(demos[el.tag], `demo for ${el.tag}`);
    const page = renderComponentPage(el, undefined);
    assert.match(page, new RegExp(`title: "${el.tag}"`));
    assert.match(page, /<Demo tag=/);
  }
});

test('the test contract page lists every element and state', () => {
  const page = renderTestContractPage(loadElements());
  for (const el of loadElements()) {
    assert.ok(page.includes(`\`${el.tag}\``));
    for (const s of el.states) assert.ok(page.includes(`\`${s}\``));
  }
});

test('the consumer skill has valid front matter and covers every tag and state', () => {
  const fm = skillFrontMatter(skill);
  assert.equal(fm?.name, 'bonbon-ui');
  assert.match(fm?.description ?? '', /^Use when building UI with the Bonbon component library/);
  assert.deepEqual(skillProblems(skill, loadElements()), []);
});

test('finds Turkish text on a page, but not in its scripts', () => {
  assert.deepEqual(turkishText('<p>Save</p><script>const a = "Aç, kapat, değiş";</script>'), []);
  assert.deepEqual(turkishText('<p>Save</p><p>Değişiklikler</p>'), ['Değişiklikler']);
});
