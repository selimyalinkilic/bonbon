/** Server render of bb-password-input (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-password-input renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('password-input', {
    attrs: { meter: true, rules: '8 upper', label: 'Password' },
    content: '',
  });
  assertDsd(result);
  assert.match(result.html, /part="rules"/);
  t.assert.snapshot(result.html);
});
