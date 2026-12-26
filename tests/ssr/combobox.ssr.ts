/** Server render of bb-combobox (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-combobox renders Declarative Shadow DOM with its input and list', async (t) => {
  const result = await renderComponent('combobox', {
    attrs: { label: 'City', value: 'bursa' },
    content:
      '<bb-option value="ankara">Ankara</bb-option><bb-option value="bursa">Bursa</bb-option>',
  });
  assertDsd(result);
  assert.match(result.html, /role="combobox"/);
  assert.match(result.html, /part="listbox"/);
  t.assert.snapshot(result.html);
});
