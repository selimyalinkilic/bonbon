/** Server render of bb-marquee (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-marquee renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('marquee', { attrs: {}, content: '<span>Tea</span>' });
  assertDsd(result);
  assert.match(result.html, /part="base"/);
  t.assert.snapshot(result.html);
});
