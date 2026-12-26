/**
 * Server render of bb-switch (Declarative Shadow DOM) in Node.
 *
 * Runs under Node's test runner with `tsx`; the snapshot lives next to this file. Refresh it with
 * `--test-update-snapshots` only after reviewing the diff. Hydration in a browser is covered by
 * the e2e suite, not here.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-switch renders Declarative Shadow DOM with its label', async (t) => {
  const result = await renderComponent('switch', { content: 'Notifications' });
  assertDsd(result);
  assert.match(result.html, />Notifications</);
  assert.match(result.html, /part="track"/);
  assert.match(result.html, /part="thumb"/);
  t.assert.snapshot(result.html);
});

test('bb-switch checked renders the on state on the host', async () => {
  const result = await renderComponent('switch', { attrs: { checked: true }, content: 'On' });
  assertDsd(result);
  assert.match(result.html, /data-state="on"/);
});
