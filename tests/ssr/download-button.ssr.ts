/** Server render of bb-download-button (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-download-button renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('download-button', { attrs: {}, content: '' });
  assertDsd(result);
  assert.match(result.html, /aria-hidden="true"/);
  t.assert.snapshot(result.html);
});
