/** Server render of bb-stepper (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-stepper renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('stepper', {
    attrs: { step: '2' },
    content: '<bb-step>Cart</bb-step>',
  });
  assertDsd(result);
  assert.match(result.html, /bb-step/);
  t.assert.snapshot(result.html);
});
