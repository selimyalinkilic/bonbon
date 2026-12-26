/** Server render of bb-command (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-command renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('command', { attrs: {}, content: '' });
  assertDsd(result);
  assert.match(result.html, /role="combobox"/);
  t.assert.snapshot(result.html);
});
