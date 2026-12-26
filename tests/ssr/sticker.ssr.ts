/** Server render of bb-sticker (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-sticker renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('sticker', { attrs: {}, content: 'New' });
  assertDsd(result);
  assert.match(result.html, /viewBox="0 0 100 100"/);
  t.assert.snapshot(result.html);
});
