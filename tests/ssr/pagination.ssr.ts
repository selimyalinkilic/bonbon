/** Server render of bb-pagination (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-pagination renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('pagination', {
    attrs: { page: '2', total: '5' },
    content: '',
  });
  assertDsd(result);
  assert.match(result.html, /aria-current="page"/);
  t.assert.snapshot(result.html);
});
