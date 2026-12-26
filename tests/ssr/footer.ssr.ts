/** Server render of bb-footer (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-footer renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('footer', {
    attrs: {},
    content:
      '<span slot="brand">Bean and Cup. Roasted on Tuesdays.</span><bb-footer-group label="Shop"><a href="#coffee">Coffee</a><a href="#cups">Cups</a></bb-footer-group><bb-footer-group label="Help"><a href="#shipping">Shipping</a><a href="#returns">Returns</a></bb-footer-group><span slot="legal">© Bean and Cup</span><a slot="end" href="#privacy">Privacy</a>',
  });
  assertDsd(result);
  assert.match(result.html, /part="base"/);
  t.assert.snapshot(result.html);
});
