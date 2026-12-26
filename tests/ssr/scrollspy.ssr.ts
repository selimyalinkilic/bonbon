/** Server render of bb-scrollspy (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-scrollspy renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('scrollspy', {
    attrs: { label: 'On this page' },
    content: '<a href="#beans">Beans</a>',
  });
  assertDsd(result);
  assert.match(result.html, /part="base"/);
  t.assert.snapshot(result.html);
});
