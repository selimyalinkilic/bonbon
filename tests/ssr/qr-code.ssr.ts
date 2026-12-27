/** Server render of bb-qr-code (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-qr-code renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('qr-code', {
    attrs: { value: 'https://example.com' },
    content: '',
  });
  assertDsd(result);
  assert.match(result.html, /QR code: https:/);
  t.assert.snapshot(result.html);
});
