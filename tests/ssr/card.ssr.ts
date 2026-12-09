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
    content: '<h3 slot="heading">Kargo takibi</h3><p>Takip kodu</p>',
  });
  assertDsd(result);
  assert.match(result.html, /Kargo takibi/);
  t.assert.snapshot(result.html);
});

test('bb-card with href renders one native link around the heading', async () => {
  const result = await renderComponent('card', {
    attrs: { href: '/pages/card.html#detay' },
    content: '<h3 slot="heading">Detaylı okuma</h3>',
  });
  assertDsd(result);
  assert.match(result.html, /<a part="link" href="\/pages\/card\.html#detay"/);
});
