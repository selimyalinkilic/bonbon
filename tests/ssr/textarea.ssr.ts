/** Server render of bb-textarea (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-textarea renders Declarative Shadow DOM with its label, text field and counter', async (t) => {
  const result = await renderComponent('textarea', {
    attrs: { label: 'Note', counter: true, maxlength: '200' },
    content: '',
  });
  assertDsd(result);
  assert.match(result.html, /part="label"/);
  assert.match(result.html, /<textarea/);
  assert.match(result.html, /part="counter"/);
  t.assert.snapshot(result.html);
});
