/** Server render of bb-tree (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-tree renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('tree', { attrs: {}, content: '' });
  assertDsd(result);
  assert.match(result.html, /part="base"/);
  t.assert.snapshot(result.html);
});
