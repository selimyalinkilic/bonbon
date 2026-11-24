import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { lintFiles } from '../lint.ts';

const fixture = (name: string): string =>
  fileURLToPath(new URL(`../fixtures/lint/${name}`, import.meta.url));

test('broken fixture fails, fixed fixture passes', async () => {
  const broken = await lintFiles([fixture('broken.js')]);
  const rules = new Set(broken.map((f) => f.rule));
  for (const rule of [
    'bonbon/no-vendor-prefix',
    'bonbon/no-unsafe-sinks',
    'lit-a11y/alt-text',
    'lit-a11y/click-events-have-key-events',
  ]) {
    assert.ok(rules.has(rule), `${rule} missing in ${JSON.stringify([...rules])}`);
  }
  assert.deepEqual(await lintFiles([fixture('fixed.js')]), []);
});
