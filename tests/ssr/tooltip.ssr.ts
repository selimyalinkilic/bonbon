/**
 * Server render of bb-tooltip (Declarative Shadow DOM) in Node.
 *
 * Runs under Node's test runner with `tsx`; the snapshot lives next to this file. Refresh it with
 * `--test-update-snapshots` only after reviewing the diff. Hover, focus and placement are covered
 * by the e2e suite, not here.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

const TRIGGER = '<button type="button">Shipping</button>';

test('bb-tooltip renders Declarative Shadow DOM with its popover surface and arrow', async (t) => {
  const result = await renderComponent('tooltip', {
    attrs: { content: 'About shipping' },
    content: TRIGGER,
  });
  assertDsd(result);
  assert.match(result.html, /role="tooltip"/);
  assert.match(result.html, /part="arrow"/);
  assert.match(result.html, /About shipping/);
  t.assert.snapshot(result.html);
});

test('bb-tooltip renders the closed state by default', async () => {
  const result = await renderComponent('tooltip', {
    attrs: { content: 'About shipping' },
    content: TRIGGER,
  });
  assertDsd(result);
  assert.match(result.html, /data-state="closed"/);
  assert.doesNotMatch(result.html, /<bb-tooltip[^>]*\sopen[\s>]/);
});

test('bb-tooltip renders the requested placement on the host', async () => {
  const result = await renderComponent('tooltip', {
    attrs: { content: 'On the right', placement: 'right' },
    content: TRIGGER,
  });
  assertDsd(result);
  assert.match(result.html, /placement="right"/);
});
