/** Server render of bb-popover (Declarative Shadow DOM) in Node; see select.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-popover renders Declarative Shadow DOM with its trigger and surface', async (t) => {
  const result = await renderComponent('popover', {
    attrs: { label: 'Calendar view' },
    content: '<button slot="trigger">View</button><p>Any content.</p>',
  });
  assertDsd(result);
  assert.match(result.html, /part="anchor"/);
  assert.match(result.html, /part="popover"/);
  assert.match(result.html, /aria-label="Calendar view"/);
  t.assert.snapshot(result.html);
});
