/** Server render of bb-stat (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-stat renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('stat', {
    attrs: { label: 'Orders', value: '1,284', change: '12%' },
    content: 'Compared with last week',
  });
  assertDsd(result);
  assert.match(result.html, /part="base"/);
  t.assert.snapshot(result.html);
});
