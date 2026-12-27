/** Server render of bb-signature (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-signature renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('signature', { attrs: { label: 'Signature' }, content: '' });
  assertDsd(result);
  assert.match(result.html, /role="img"/);
  t.assert.snapshot(result.html);
});
