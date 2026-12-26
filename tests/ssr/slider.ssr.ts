/** Server render of bb-slider (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-slider renders Declarative Shadow DOM with its label, range input and value', async (t) => {
  const result = await renderComponent('slider', {
    attrs: { label: 'Volume', value: '40', 'show-value': true, unit: 'percent' },
    content: '',
  });
  assertDsd(result);
  assert.match(result.html, /part="label"/);
  assert.match(result.html, /type="range"/);
  assert.doesNotMatch(result.html, /<[^>]+ style=/); // blocked by a strict CSP
  t.assert.snapshot(result.html);
});
