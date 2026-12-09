/**
 * Server render of bb-tabs, bb-tab and bb-tab-panel (Declarative Shadow DOM) in Node.
 *
 * Runs under Node's test runner with `tsx`; the snapshot lives next to this file. Refresh it with
 * `--test-update-snapshots` only after reviewing the diff. Hydration and roving focus are covered
 * by the e2e suite, not here.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

const TABS = `
  <bb-tab value="overview">Genel bakış</bb-tab>
  <bb-tab value="specs">Teknik</bb-tab>
  <bb-tab-panel value="overview"><p>Ürün her gün kargoya verilir.</p></bb-tab-panel>
  <bb-tab-panel value="specs"><p>Ağırlık ve ölçüler.</p></bb-tab-panel>`;

test('bb-tabs renders Declarative Shadow DOM with its tablist and indicator', async (t) => {
  const result = await renderComponent('tabs', { attrs: { value: 'overview' }, content: TABS });
  assertDsd(result);
  assert.match(result.html, /role="tablist"/);
  assert.match(result.html, /part="indicator"/);
  t.assert.snapshot(result.html);
});

test('bb-tabs vertical renders the vertical orientation on the tablist', async () => {
  const result = await renderComponent('tabs', {
    attrs: { orientation: 'vertical', value: 'overview' },
    content: TABS,
  });
  assertDsd(result);
  assert.match(result.html, /aria-orientation="vertical"/);
});
