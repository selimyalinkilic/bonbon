/**
 * Server render of bb-checkbox (Declarative Shadow DOM) in Node.
 *
 * Runs under Node's test runner with `tsx`; the snapshot lives next to this file. Refresh it with
 * `--test-update-snapshots` only after reviewing the diff. Hydration in a browser is covered by
 * the e2e suite, not here.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-checkbox renders Declarative Shadow DOM with its label', async (t) => {
  const result = await renderComponent('checkbox', { content: 'Haber bülteni' });
  assertDsd(result);
  assert.match(result.html, />Haber bülteni</);
  assert.match(result.html, /part="box"/);
  t.assert.snapshot(result.html);
});

test('bb-checkbox indeterminate renders the mixed-state attributes', async () => {
  const result = await renderComponent('checkbox', {
    attrs: { indeterminate: true },
    content: 'Tümü',
  });
  assertDsd(result);
  assert.match(result.html, /indeterminate/);
});
