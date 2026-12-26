/**
 * Server render of bb-toast (Declarative Shadow DOM) in Node.
 *
 * Runs under Node's test runner with `tsx`; the snapshot lives next to this file. Refresh it with
 * `--test-update-snapshots` only after reviewing the diff. Timers, the region queue and hover
 * pause are covered by the unit and e2e suites, not here.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-toast renders Declarative Shadow DOM with its heading and message', async (t) => {
  const result = await renderComponent('toast', {
    attrs: { variant: 'success', heading: 'Saved' },
    content: 'Changes saved.',
  });
  assertDsd(result);
  assert.match(result.html, /part="toast"/);
  assert.match(result.html, /part="timer"/);
  assert.match(result.html, />Saved</);
  assert.match(result.html, />Changes saved\.</);
  t.assert.snapshot(result.html);
});

test('bb-toast error variant is announced with role alert', async () => {
  const result = await renderComponent('toast', {
    attrs: { variant: 'error', dismissible: true },
    content: 'No connection.',
  });
  assertDsd(result);
  assert.match(result.html, /role="alert"/);
  assert.match(result.html, /part="close"/);
});

test('bb-toast non-error variant renders as an output element', async () => {
  const result = await renderComponent('toast', { attrs: { variant: 'info' }, content: 'Note.' });
  assertDsd(result);
  assert.match(result.html, /<output[^>]*part="toast"/);
  assert.doesNotMatch(result.html, /role="alert"/);
});
