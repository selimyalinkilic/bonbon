/**
 * Server render of bb-badge (Declarative Shadow DOM) in Node.
 *
 * Runs under Node's test runner with `tsx`; the snapshot lives next to this file. Refresh it with
 * `--test-update-snapshots` only after reviewing the diff. Hydration is covered by the e2e suite.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-badge renders Declarative Shadow DOM with its text', async (t) => {
  const result = await renderComponent('badge', {
    attrs: { variant: 'success' },
    content: 'Hazır',
  });
  assertDsd(result);
  assert.match(result.html, />Hazır</);
  t.assert.snapshot(result.html);
});

test('bb-badge live renders role="status" and a decorative dot when dot is set', async () => {
  const result = await renderComponent('badge', {
    attrs: { live: true, dot: true, variant: 'warning' },
    content: 'Bekliyor',
  });
  assertDsd(result);
  assert.match(result.html, /role="status"/);
  assert.match(result.html, /part="dot"/);
  assert.match(result.html, /aria-hidden="true"/);
});
