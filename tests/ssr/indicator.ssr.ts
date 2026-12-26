/** Server render of bb-indicator (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-indicator renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('indicator', {
    attrs: { count: '3', label: '3 unread messages' },
    content: '<bb-button variant="ghost">Inbox</bb-button>',
  });
  assertDsd(result);
  assert.match(result.html, /part="base"/);
  t.assert.snapshot(result.html);
});
