/** Server render of bb-empty-state (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-empty-state renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('empty-state', {
    attrs: { heading: 'No recipes yet' },
    content: 'Save one.',
  });
  assertDsd(result);
  assert.match(result.html, /No recipes yet/);
  t.assert.snapshot(result.html);
});
