/** Server render of bb-avatar (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-avatar renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('avatar', { attrs: { name: 'Ada Lovelace' }, content: '' });
  assertDsd(result);
  assert.match(result.html, />AL</);
  t.assert.snapshot(result.html);
});
