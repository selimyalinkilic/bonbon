/** Server render of bb-context-menu (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-context-menu renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('context-menu', { attrs: {}, content: '' });
  assertDsd(result);
  assert.match(result.html, /shadowrootmode/);
  t.assert.snapshot(result.html);
});
