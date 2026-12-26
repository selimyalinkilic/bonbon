/** Server render of bb-list (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-list renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('list', {
    attrs: { label: 'Settings' },
    content:
      '<bb-list-item href="#profile" description="Name, picture and address" current>Profile<bb-badge slot="end" size="sm">New</bb-badge></bb-list-item><bb-list-item interactive description="How we reach you">Notifications</bb-list-item><bb-list-item description="Shown in the app only">Language<bb-switch slot="end" aria-label="Follow the system"></bb-switch></bb-list-item>',
  });
  assertDsd(result);
  assert.match(result.html, /part="base"/);
  t.assert.snapshot(result.html);
});
