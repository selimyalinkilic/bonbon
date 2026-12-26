/** Server render of bb-divider (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-divider renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('divider', { attrs: { label: 'or' }, content: '' });
  assertDsd(result);
  assert.match(result.html, /role="separator"/);
  t.assert.snapshot(result.html);
});
