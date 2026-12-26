/** Server render of bb-chip (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-chip renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('chip', { attrs: { removable: true }, content: 'Coffee' });
  assertDsd(result);
  assert.match(result.html, /part="remove"/);
  t.assert.snapshot(result.html);
});
