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

test('the server output places the tabs in the tab strip and marks the selection', async () => {
  const result = await renderComponent('tabs', { attrs: { value: 'specs' }, content: TABS });
  // Every tab carries its slot and role in the markup, so it sits in the strip before any script.
  assert.equal((result.html.match(/<bb-tab[^>]*slot="tab"/g) ?? []).length, 2);
  assert.equal((result.html.match(/<bb-tab[^>]*role="tab"/g) ?? []).length, 2);
  assert.equal((result.html.match(/<bb-tab-panel[^>]*role="tabpanel"/g) ?? []).length, 2);
  // The first-paint stylesheet selects the tab and the panel of `value`, and nothing else.
  assert.match(result.html, /::slotted\(bb-tab\[value="specs"\]\)/);
  assert.match(result.html, /::slotted\(bb-tab-panel\[value="specs"\]\)/);
  assert.doesNotMatch(result.html, /::slotted\(bb-tab\[value="overview"\]\)/);
});

test('without a value the first tab and panel are the ones shown', async () => {
  const result = await renderComponent('tabs', { content: TABS });
  assert.match(result.html, /::slotted\(bb-tab:first-of-type\)/);
  assert.match(result.html, /::slotted\(bb-tab-panel:first-of-type\)/);
});

test('a hostile value cannot leave the first-paint stylesheet', async () => {
  const value = '"]{}</style><script>alert(1)</script>&';
  const result = await renderComponent('tabs', { attrs: { value }, content: TABS });
  const styles = [
    ...result.html.matchAll(/<style>(:host\(:not\(\[data-ready\]\)\)[^<]*)<\/style>/g),
  ];
  assert.equal(styles.length, 1, 'one first-paint <style>, closed where it was opened');
  assert.doesNotMatch(result.html, /<script>alert/);
  assert.doesNotMatch(styles[0]![1]!, /[<>&]/);
});
