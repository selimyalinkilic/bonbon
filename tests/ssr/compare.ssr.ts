/** Server render of bb-compare (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-compare renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('compare', {
    attrs: { label: 'Room before and after', 'before-label': 'Before', 'after-label': 'After' },
    content:
      '<div slot="before" style="block-size:12rem;background:var(--bb-butter)"></div><div slot="after" style="block-size:12rem;background:var(--bb-sky)"></div>',
  });
  assertDsd(result);
  assert.match(result.html, /part="base"/);
  t.assert.snapshot(result.html);
});
