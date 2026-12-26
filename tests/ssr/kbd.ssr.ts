/** Server render of bb-kbd (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-kbd renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('kbd', { attrs: { keys: 'Mod+K' }, content: '' });
  assertDsd(result);
  assert.match(result.html, />Ctrl</);
  t.assert.snapshot(result.html);
});
