/**
 * Server render of bb-radio (Declarative Shadow DOM) in Node.
 *
 * Runs under Node's test runner with `tsx`; the snapshot lives next to this file. Refresh it with
 * `--test-update-snapshots` only after reviewing the diff. Hydration in a browser is covered by
 * the e2e suite, not here. The harness renders one element, so the bb-radio-group wrapper is
 * not covered here.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-radio renders Declarative Shadow DOM with its label', async (t) => {
  const result = await renderComponent('radio', { attrs: { value: 'mail' }, content: 'E-posta' });
  assertDsd(result);
  assert.match(result.html, />E-posta</);
  assert.match(result.html, /part="dot"/);
  t.assert.snapshot(result.html);
});

test('bb-radio disabled renders the disabled attribute on the host', async () => {
  const result = await renderComponent('radio', {
    attrs: { value: 'transfer', disabled: true },
    content: 'Havale',
  });
  assertDsd(result);
  assert.match(result.html, /disabled/);
});
