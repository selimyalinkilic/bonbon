/**
 * Server render of bb-progress (Declarative Shadow DOM) in Node.
 *
 * Runs under Node's test runner with `tsx`; the snapshot lives next to this file. Refresh it with
 * `--test-update-snapshots` only after reviewing the diff. Hydration in a browser is covered by
 * the e2e suite, not here.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-progress renders its track, fill and percent text with Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('progress', {
    attrs: { label: 'Yükleme', value: '40', 'show-value': true },
    content: '',
  });
  assertDsd(result);
  assert.match(result.html, /part="track"/);
  assert.match(result.html, /part="fill"/);
  assert.match(result.html, /part="value"/);
  t.assert.snapshot(result.html);
});

test('bb-progress server output carries no ARIA role; the role is added in the browser', async () => {
  const result = await renderComponent('progress', {
    attrs: { label: 'Yükleme', value: '40' },
    content: '',
  });
  assertDsd(result);
  assert.doesNotMatch(result.html, /role="/);
  assert.doesNotMatch(result.html, /aria-valuenow/);
});

test('bb-progress indeterminate renders the stripes without a value', async () => {
  const result = await renderComponent('progress', {
    attrs: { label: 'Hazırlanıyor', indeterminate: true },
    content: '',
  });
  assertDsd(result);
  assert.match(result.html, /part="fill"/);
  assert.doesNotMatch(result.html, /part="value"/);
});
