/** Server render of bb-pin-input (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-pin-input renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('pin-input', {
    attrs: { length: '4', value: '12', label: 'Code' },
    content: '',
  });
  assertDsd(result);
  assert.match(result.html, /<b>/);
  t.assert.snapshot(result.html);
});
