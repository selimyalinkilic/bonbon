/**
 * Server render of bb-input (Declarative Shadow DOM) in Node.
 *
 * Runs under Node's test runner with `tsx`; the snapshot lives next to this file. Refresh it with
 * `--test-update-snapshots` only after reviewing the diff. Hydration in a browser is covered by
 * the e2e suite, not here.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-input renders Declarative Shadow DOM with its label', async (t) => {
  const result = await renderComponent('input', { attrs: { label: 'Full name' } });
  assertDsd(result);
  assert.match(result.html, /part="label"/);
  assert.match(result.html, /Full name/);
  assert.match(result.html, /part="input"/);
  t.assert.snapshot(result.html);
});

test('bb-input password renders the native password type with a reveal button', async () => {
  const result = await renderComponent('input', {
    attrs: { type: 'password', reveal: true, label: 'Password' },
  });
  assertDsd(result);
  assert.match(result.html, /type="password"/);
  assert.match(result.html, /part="reveal"/);
});

test('bb-input invalid error renders the live region with the custom message', async () => {
  const result = await renderComponent('input', {
    attrs: { error: 'This name is taken', label: 'User name' },
  });
  assertDsd(result);
  assert.match(result.html, /aria-live="polite"/);
  assert.match(result.html, /This name is taken/);
});
