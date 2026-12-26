/** Server render of bb-navbar (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-navbar renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('navbar', {
    attrs: { label: 'Shop' },
    content:
      '<a slot="brand" href="#home">Bean and Cup</a><a href="#coffee" aria-current="page">Coffee</a><a href="#cups">Cups</a><a href="#stories">Stories</a><bb-button slot="end" size="sm">Basket</bb-button>',
  });
  assertDsd(result);
  assert.match(result.html, /part="base"/);
  t.assert.snapshot(result.html);
});
