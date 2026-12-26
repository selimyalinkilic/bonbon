/** Server render of bb-chat-bubble (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-chat-bubble renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('chat-bubble', {
    attrs: { name: 'Maya', time: '09:41' },
    content: '<bb-avatar slot="avatar" name="Maya Chen" size="sm"></bb-avatar>The parcel is here!',
  });
  assertDsd(result);
  assert.match(result.html, /part="base"/);
  t.assert.snapshot(result.html);
});
