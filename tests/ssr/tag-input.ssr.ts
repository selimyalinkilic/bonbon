/** Server render of bb-tag-input (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-tag-input renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('tag-input', {
    attrs: { value: 'tea,coffee', label: 'Tags' },
    content: '',
  });
  assertDsd(result);
  assert.match(result.html, /bb-chip/);
  t.assert.snapshot(result.html);
});
