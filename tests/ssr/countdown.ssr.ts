/** Server render of bb-countdown (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-countdown renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('countdown', { attrs: { seconds: '90' }, content: '' });
  assertDsd(result);
  assert.match(result.html, /role="timer"/);
  t.assert.snapshot(result.html);
});
