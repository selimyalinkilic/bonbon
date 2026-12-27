/** Server render of bb-tour (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-tour renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('tour', {
    content: '<bb-tour-step heading="Welcome">Four stops, one minute.</bb-tour-step>',
  });
  assertDsd(result);
  assert.match(result.html, /part="dialog"/);
  t.assert.snapshot(result.html);
});
