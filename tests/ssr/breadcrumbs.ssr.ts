/** Server render of bb-breadcrumbs (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-breadcrumbs renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('breadcrumbs', {
    attrs: {},
    content: '<a href="#a">Home</a>',
  });
  assertDsd(result);
  assert.match(result.html, /aria-label="Breadcrumbs"/);
  t.assert.snapshot(result.html);
});
