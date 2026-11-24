import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { attributeMeta, type Cem } from '../cem-to-html-validate.ts';
import { validateHtml } from '../html.ts';

const fixture = (name: string): string =>
  readFileSync(fileURLToPath(new URL(`../fixtures/html/${name}`, import.meta.url)), 'utf8');

const cem: Cem = {
  modules: [
    {
      declarations: [
        {
          kind: 'class',
          name: 'BbButton',
          tagName: 'bb-button',
          attributes: [
            { name: 'variant', type: { text: "'solid' | 'ghost' | 'danger'" } },
            { name: 'loading', type: { text: 'boolean' } },
            { name: 'pressed', type: { text: 'boolean | null' } },
            { name: 'name', type: { text: 'IconName | (string & {})' } },
          ],
        },
      ],
    },
  ],
};

test('attributeMeta maps CEM types', () => {
  assert.deepEqual(attributeMeta("'a' | 'b'"), { enum: ['a', 'b'] });
  assert.deepEqual(attributeMeta('boolean'), { boolean: true });
  assert.deepEqual(attributeMeta('boolean | null', 'pressed'), {
    enum: ['', 'true', 'false', 'pressed'],
  });
  assert.deepEqual(attributeMeta('string'), {});
});

test('html-validate rejects <bb-button variant="nope"> and accepts a valid variant', async () => {
  const broken = await validateHtml(fixture('broken.html'), cem, 'broken.html');
  assert.ok(
    broken.some((f) => f.rule === 'attribute-allowed-values'),
    JSON.stringify(broken),
  );
  assert.deepEqual(await validateHtml(fixture('fixed.html'), cem, 'fixed.html'), []);
});
