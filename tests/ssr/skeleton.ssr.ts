/** Server render of bb-skeleton (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-skeleton renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('skeleton', { attrs: { lines: '2' }, content: '' });
  assertDsd(result);
  assert.match(result.html, /class="bone"/);
  t.assert.snapshot(result.html);
});
