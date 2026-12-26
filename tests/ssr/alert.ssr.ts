/** Server render of bb-alert (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-alert renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('alert', {
    attrs: { heading: 'Hello', variant: 'error' },
    content: 'Text',
  });
  assertDsd(result);
  assert.match(result.html, /part="icon"/);
  t.assert.snapshot(result.html);
});
