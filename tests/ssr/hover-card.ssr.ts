/** Server render of bb-hover-card (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-hover-card renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('hover-card', {
    attrs: {},
    content: '<a slot="trigger" href="#x">Maya</a>Roaster',
  });
  assertDsd(result);
  assert.match(result.html, /role="group"/);
  t.assert.snapshot(result.html);
});
