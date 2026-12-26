/** Server render of bb-lightbox (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-lightbox renders Declarative Shadow DOM, its links stay links', async (t) => {
  const result = await renderComponent('lightbox', {
    attrs: { label: 'Photos' },
    content: '<a href="/lake.svg"><img src="/lake.svg" alt="The lake"></a>',
  });
  assertDsd(result);
  assert.match(result.html, /<a href="\/lake.svg">/);
  t.assert.snapshot(result.html);
});
