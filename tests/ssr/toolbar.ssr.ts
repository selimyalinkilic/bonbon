/** Server render of bb-toolbar (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-toolbar renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('toolbar', {
    attrs: { label: 'Text' },
    content: '<bb-button>A</bb-button>',
  });
  assertDsd(result);
  assert.match(result.html, /role="toolbar"/);
  t.assert.snapshot(result.html);
});
