/** Server render of bb-drawer (Declarative Shadow DOM) in Node; see dialog.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-drawer renders Declarative Shadow DOM with its placement, panel and close button', async (t) => {
  const result = await renderComponent('drawer', {
    attrs: { label: 'Filters', placement: 'start' },
    content: 'Pick a color.',
  });
  assertDsd(result);
  assert.match(result.html, /placement="start"/);
  assert.match(result.html, /part="panel"/);
  assert.match(result.html, /part="close"/);
  assert.match(result.html, /aria-label="Filters"/);
  t.assert.snapshot(result.html);
});
