/** Server render of bb-phone-input (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-phone-input renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('phone-input', {
    attrs: { value: '+905321234567', label: 'Phone' },
    content: '',
  });
  assertDsd(result);
  assert.match(result.html, /532 123 45 67/);
  t.assert.snapshot(result.html);
});
