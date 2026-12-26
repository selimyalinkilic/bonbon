/** Server render of bb-sortable (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-sortable renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('sortable', { attrs: {}, content: '<div>One</div>' });
  assertDsd(result);
  assert.match(result.html, /part="list"/);
  t.assert.snapshot(result.html);
});
