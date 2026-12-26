/** Server render of bb-field-group (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-field-group renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('field-group', {
    attrs: { label: 'Delivery address' },
    content: '',
  });
  assertDsd(result);
  assert.match(result.html, /role="group"/);
  t.assert.snapshot(result.html);
});
