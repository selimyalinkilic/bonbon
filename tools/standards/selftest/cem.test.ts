import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { contractErrors, schemaErrors } from '../cem.ts';

const load = (name: string): never =>
  JSON.parse(
    readFileSync(fileURLToPath(new URL(`../fixtures/cem/${name}`, import.meta.url)), 'utf8'),
  ) as never;

test('schema: broken manifest fails, fixed passes', () => {
  assert.ok(schemaErrors(load('broken.json')).length > 0);
  assert.deepEqual(schemaErrors(load('fixed.json')), []);
});

test('contract: element without keyboard map fails, with contract passes', async () => {
  const manifest = load('fixed.json');
  assert.equal((await contractErrors(manifest, async () => undefined)).length, 1);
  assert.equal(
    (await contractErrors(manifest, async () => ({ keys: [], roles: ['button'] }))).length,
    0,
  );
});
