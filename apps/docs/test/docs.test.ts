import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { loadElements } from '../scripts/cem.ts';
import { grouped, mdx, renderComponentPage, renderTestContractPage } from '../scripts/pages.ts';
import { skillFrontMatter, skillProblems, turkishText } from '../scripts/verify-pages.ts';
import { nameOf, parts } from '../src/component-groups.ts';
import { demos } from '../src/demos/index.ts';
import { unknownAttributes } from './attributes.ts';

const here = dirname(fileURLToPath(import.meta.url));
const skill = readFileSync(
  resolve(here, '../../../packages/core/skills/bonbon-ui/SKILL.md'),
  'utf8',
);

test('mdx escapes braces and angle brackets outside code spans only', () => {
  assert.equal(mdx('a {b} <c> `{d}`'), 'a &#123;b&#125; &#60;c&#62; `{d}`');
});

test('every element has a generated page with its tag, and a live demo or the way to it', () => {
  const elements = loadElements();
  assert.ok(elements.length >= 18);
  for (const el of elements) {
    const page = renderComponentPage(el, undefined);
    assert.match(page, new RegExp(`^title: "${nameOf(el.slug)}"$`, 'm'));
    assert.ok(page.includes(`\`<${el.tag}>\``));
    const part = parts[el.slug];
    assert.equal(Boolean(demos[el.tag]), !part, `demo for ${el.tag}`);
    assert.match(page, part ? new RegExp(`/components/${part.of}/#live-demo`) : /<Demo tag=/);
  }
});

test('no two pages show the same demo', () => {
  const all = Object.values(demos).map((demo) => demo.html);
  assert.equal(new Set(all).size, all.length);
});

test('every element is in one group of the menu, and a missing one is an error', () => {
  const elements = loadElements();
  assert.equal(
    grouped(elements).flatMap((group) => group.elements).length + Object.keys(parts).length,
    elements.length,
  );
  assert.throws(() => grouped([...elements, { ...elements[0]!, slug: 'new-one' }]), /new-one/);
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

test('the site uses only attributes that the elements have', () => {
  assert.deepEqual(unknownAttributes(resolve(here, '../src')), []);
});
