/** Server render of bb-range-slider (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-range-slider renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('range-slider', {
    attrs: { label: 'Price', value: '20/80', 'show-value': '' },
    content: '',
  });
  assertDsd(result);
  assert.match(result.html, /part="base"/);
  t.assert.snapshot(result.html);
});
