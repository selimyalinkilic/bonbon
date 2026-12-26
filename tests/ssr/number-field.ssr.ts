/** Server render of bb-number-field (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-number-field renders Declarative Shadow DOM with its label, input and buttons', async (t) => {
  const result = await renderComponent('number-field', {
    attrs: { label: 'Cups', value: '2', min: '0' },
    content: '',
  });
  assertDsd(result);
  assert.match(result.html, /role="spinbutton"/);
  assert.match(result.html, /part="increment"/);
  t.assert.snapshot(result.html);
});
