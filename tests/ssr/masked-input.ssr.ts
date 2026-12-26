/** Server render of bb-masked-input (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-masked-input renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('masked-input', {
    attrs: { value: '4242424242424242', label: 'Card' },
    content: '',
  });
  assertDsd(result);
  assert.match(result.html, /value="4242 4242 4242 4242"/);
  t.assert.snapshot(result.html);
});
