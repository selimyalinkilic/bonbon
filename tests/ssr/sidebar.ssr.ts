/** Server render of bb-sidebar (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-sidebar renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('sidebar', { attrs: {}, content: '' });
  assertDsd(result);
  assert.match(result.html, /shadowrootmode/);
  t.assert.snapshot(result.html);
});
