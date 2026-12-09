import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { buildModel, type Cem } from '../src/model.ts';
import { emitTarget, TARGETS, type Target } from '../src/run.ts';

/**
 * Generator snapshots for a two-element manifest: `bb-toggle` (carries `@model`) and `bb-panel`
 * (events and named slots). Each target's emitted element files are compared with a stored snapshot.
 * Regenerate after reviewing the diff with `BONBON_UPDATE_SNAPSHOTS=1 pnpm exec tsx --test tools/codegen/test/snapshot.test.ts`.
 */
const fixturePath = join(import.meta.dirname, 'fixtures', 'two-elements.cem.json');
const snapshotPath = (target: Target): string =>
  join(import.meta.dirname, 'snapshots', `${target}.snap.txt`);

const model = buildModel(JSON.parse(readFileSync(fixturePath, 'utf8')) as Cem);

/** Element files only (the shared `states.ts` is covered by the snapshot of the first target). */
function render(target: Target): string {
  const files = emitTarget(target, model);
  return [...files]
    .filter(([name]) => name !== 'states.ts')
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, content]) => `=== ${name} ===\n${content.trimEnd()}\n`)
    .join('\n');
}

for (const target of TARGETS) {
  test(`snapshot: ${target} generator output for the two-element fixture`, () => {
    const actual = render(target);
    if (process.env.BONBON_UPDATE_SNAPSHOTS === '1') {
      writeFileSync(snapshotPath(target), actual);
      return;
    }
    const expected = readFileSync(snapshotPath(target), 'utf8');
    assert.equal(actual, expected, `${target} output changed; review and regenerate the snapshot`);
  });
}

test('snapshot fixture: both elements present with the expected model event', () => {
  assert.deepEqual(
    model.map((e) => e.tag),
    ['bb-panel', 'bb-toggle'],
  );
  assert.deepEqual(model.find((e) => e.tag === 'bb-toggle')?.model, {
    prop: 'pressed',
    event: 'change',
  });
});
