/**
 * Server render of bb-card (Declarative Shadow DOM) in Node.
 *
 * Runs under Node's test runner with `tsx`; the snapshot lives next to this file. Refresh it with
 * `--test-update-snapshots` only after reviewing the diff. Hydration is covered by the e2e suite.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-card renders Declarative Shadow DOM with its heading', async (t) => {
  const result = await renderComponent('card', {
    attrs: { elevation: 'flat' },
    content: '<h3 slot="heading">Track a parcel</h3><p>Tracking code</p>',
  });
  assertDsd(result);
  assert.match(result.html, /Track a parcel/);
  t.assert.snapshot(result.html);
});

test('bb-card with href renders one native link around the heading', async () => {
  const result = await renderComponent('card', {
    attrs: { href: '/pages/card.html#detail' },
    content: '<h3 slot="heading">Read in detail</h3>',
  });
  assertDsd(result);
  assert.match(result.html, /<a part="link" href="\/pages\/card\.html#detail"/);
});
