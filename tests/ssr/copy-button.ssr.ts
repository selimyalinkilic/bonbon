/** Server render of bb-copy-button (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-copy-button renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('copy-button', { attrs: {}, content: '' });
  assertDsd(result);
  assert.match(result.html, /aria-hidden="true"/);
  t.assert.snapshot(result.html);
});
