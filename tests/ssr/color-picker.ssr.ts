/** Server render of bb-color-picker (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-color-picker renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('color-picker', {
    attrs: { label: 'Color', value: '#cdb4ff' },
    content: '',
  });
  assertDsd(result);
  assert.match(result.html, /#cdb4ff/);
  t.assert.snapshot(result.html);
});
