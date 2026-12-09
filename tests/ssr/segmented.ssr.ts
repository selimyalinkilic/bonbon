/**
 * Server render of bb-segmented and bb-segment (Declarative Shadow DOM) in Node.
 *
 * Runs under Node's test runner with `tsx`; the snapshot lives next to this file. Refresh it with
 * `--test-update-snapshots` only after reviewing the diff. Hydration and the indicator are covered
 * by the e2e suite, not here.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

const SEGMENTS = `<bb-segment value="day">Gün</bb-segment><bb-segment value="week">Hafta</bb-segment>`;

test('bb-segmented renders Declarative Shadow DOM with its indicator and slot', async (t) => {
  const result = await renderComponent('segmented', {
    attrs: { value: 'week', size: 'lg' },
    content: SEGMENTS,
  });
  assertDsd(result);
  assert.match(result.html, /part="indicator"/);
  assert.match(result.html, /<slot/);
  t.assert.snapshot(result.html);
});

test('bb-segmented disabled renders the disabled attribute on the host', async () => {
  const result = await renderComponent('segmented', {
    attrs: { disabled: true, value: 'day' },
    content: SEGMENTS,
  });
  assertDsd(result);
  assert.match(result.html, /disabled/);
});
