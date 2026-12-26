/** Server render of bb-time-picker (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-time-picker renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('time-picker', {
    attrs: { label: 'Start', value: '09:30' },
    content: '',
  });
  assertDsd(result);
  assert.match(result.html, /09:30/);
  t.assert.snapshot(result.html);
});
