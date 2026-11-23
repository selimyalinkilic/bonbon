/**
 * Server render of bb-button and bb-loading-dots (Declarative Shadow DOM) in Node.
 *
 * Runs under Node's test runner with `tsx`; the snapshot lives next to this file. Refresh it with
 * `--test-update-snapshots` only after reviewing the diff. Hydration in a browser is covered by
 * the e2e suite, not here.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-button renders Declarative Shadow DOM with its label', async (t) => {
  const result = await renderComponent('button', {
    attrs: { variant: 'ghost', size: 'lg' },
    content: 'Vazgeç',
  });
  assertDsd(result);
  assert.match(result.html, />Vazgeç</);
  t.assert.snapshot(result.html);
});

test('bb-button loading renders aria-busy and the spinner', async () => {
  const result = await renderComponent('button', { attrs: { loading: true }, content: 'Kaydet' });
  assertDsd(result);
  assert.match(result.html, /aria-busy="true"/);
  assert.match(result.html, /part="spinner"/);
});

test('bb-loading-dots renders three dots in a status region', async (t) => {
  const result = await renderComponent('loading-dots', { attrs: { size: 'sm' }, content: '' });
  assertDsd(result);
  assert.match(result.html, /role="status"/);
  assert.equal(result.html.match(/part="dot"/g)?.length, 3);
  t.assert.snapshot(result.html);
});
