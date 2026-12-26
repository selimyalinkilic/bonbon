/** Server render of bb-table (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-table renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('table', { attrs: { label: 'Drinks' }, content: '' });
  assertDsd(result);
  assert.match(result.html, /<caption/);
  t.assert.snapshot(result.html);
});
