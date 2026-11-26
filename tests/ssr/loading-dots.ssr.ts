/**
 * Server render of bb-loading-dots (Declarative Shadow DOM) in Node.
 *
 * Runs under Node's test runner with `tsx`; the snapshot lives next to this file. Refresh it with
 * `--test-update-snapshots` only after reviewing the diff. Hydration in a browser is covered by
 * the e2e suite, not here.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-loading-dots renders three dots in a status region', async (t) => {
  const result = await renderComponent('loading-dots', { attrs: { size: 'sm' }, content: '' });
  assertDsd(result);
  assert.match(result.html, /role="status"/);
  assert.equal(result.html.match(/part="dot dot-[1-3]"/g)?.length, 3);
  t.assert.snapshot(result.html);
});

test('bb-loading-dots gives each dot an indexed test id', async () => {
  const result = await renderComponent('loading-dots', {
    attrs: { 'data-testid': 'wait' },
    content: '',
  });
  assertDsd(result);
  for (const i of [1, 2, 3]) assert.match(result.html, new RegExp(`data-testid="wait__dot-${i}"`));
});

test('bb-loading-dots renders a custom label as the status text', async () => {
  const result = await renderComponent('loading-dots', {
    attrs: { label: 'Veriler getiriliyor' },
    content: '',
  });
  assertDsd(result);
  assert.match(result.html, /Veriler getiriliyor/);
});
