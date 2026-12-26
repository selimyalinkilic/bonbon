/** Server render of bb-carousel (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-carousel renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('carousel', { attrs: {}, content: '<p>One</p>' });
  assertDsd(result);
  assert.match(result.html, /aria-roledescription="carousel"/);
  t.assert.snapshot(result.html);
});
