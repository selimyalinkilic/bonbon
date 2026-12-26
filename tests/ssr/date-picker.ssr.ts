/** Server render of bb-date-picker (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-date-picker renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('date-picker', {
    attrs: { label: 'Day', value: '2026-12-17' },
    content: '',
  });
  assertDsd(result);
  assert.match(result.html, /17\.12\.2026/);
  t.assert.snapshot(result.html);
});
