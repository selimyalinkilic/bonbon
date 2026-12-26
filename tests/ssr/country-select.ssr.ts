/** Server render of bb-country-select (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-country-select renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('country-select', {
    attrs: { value: 'TR', label: 'Country' },
    content: '',
  });
  assertDsd(result);
  assert.match(result.html, /bb-combobox/);
  t.assert.snapshot(result.html);
});
