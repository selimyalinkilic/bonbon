/** Server render of bb-celebrate (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-celebrate renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('celebrate', {
    attrs: { on: 'click' },
    content: '<b>Hi</b>',
  });
  assertDsd(result);
  assert.match(result.html, /part="base"/);
  t.assert.snapshot(result.html);
});
