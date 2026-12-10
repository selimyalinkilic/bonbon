import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { buildModel, type Cem } from '../src/model.ts';
import { emitLlms, replaceBetween, skillSections, SKILL_MARKERS } from '../src/targets/llms.ts';

const here = dirname(fileURLToPath(import.meta.url));
const model = buildModel(
  JSON.parse(readFileSync(join(here, 'fixtures/two-elements.cem.json'), 'utf8')) as Cem,
);

test('llms files carry the hand-written content and every element', () => {
  const files = emitLlms(model, {
    guidelines: "## Do and don't\n\n- Do x.",
    usage: '## Usage\n\nuse it',
    tokens: '',
  });
  const full = files.get('llms-full.txt') ?? '';
  assert.match(full, /## Do and don't/);
  assert.match(full, /## Usage/);
  for (const el of model) {
    assert.ok(full.includes(`## ${el.tag}`));
    assert.ok((files.get('llms.txt') ?? '').includes(`- ${el.tag}:`));
  }
});

test('generated skill sections replace only the marked region', () => {
  const [open, close] = SKILL_MARKERS.components;
  const text = `before\n${open}\nold\n${close}\nafter\n`;
  const next = replaceBetween(text, SKILL_MARKERS.components, skillSections(model).components);
  assert.ok(next.startsWith('before\n') && next.endsWith('after\n'));
  assert.ok(!next.includes('old'));
  assert.ok(next.includes(model[0]?.tag ?? ''));
  assert.equal(replaceBetween('no markers', SKILL_MARKERS.components, 'x'), 'no markers');
});
