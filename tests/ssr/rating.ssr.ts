/** Server render of bb-rating (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-rating renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('rating', { attrs: { value: '3' }, content: '' });
  assertDsd(result);
  assert.match(result.html, /radiogroup/);
  t.assert.snapshot(result.html);
});
