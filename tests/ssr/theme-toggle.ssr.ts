/**
 * Server render of bb-theme-toggle (Declarative Shadow DOM) in Node.
 *
 * Runs under Node's test runner with `tsx`; the snapshot lives next to this file. Refresh it with
 * `--test-update-snapshots` only after reviewing the diff. Hydration in a browser is covered by
 * the e2e suite, not here.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-theme-toggle renders a native button inside Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('theme-toggle', { content: '' });
  assertDsd(result);
  assert.match(result.html, /<button/);
  assert.match(result.html, /part="button"/);
  assert.match(result.html, /part="icon"/);
  t.assert.snapshot(result.html);
});

test('bb-theme-toggle server output carries no ARIA role; the name is set in the browser text', async () => {
  const result = await renderComponent('theme-toggle', { attrs: { cycle: 'three' }, content: '' });
  assertDsd(result);
  assert.doesNotMatch(result.html, /role="/);
});
