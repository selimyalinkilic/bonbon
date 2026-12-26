/** Server render of bb-file-drop (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-file-drop renders Declarative Shadow DOM with its area and file input', async (t) => {
  const result = await renderComponent('file-drop', {
    attrs: { label: 'Papers', accept: '.pdf' },
    content: '',
  });
  assertDsd(result);
  assert.match(result.html, /type="file"/);
  t.assert.snapshot(result.html);
});
