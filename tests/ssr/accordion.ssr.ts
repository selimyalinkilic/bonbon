/**
 * Server render of bb-accordion and bb-accordion-item (Declarative Shadow DOM) in Node.
 *
 * Runs under Node's test runner with `tsx`; the snapshot lives next to this file. Refresh it with
 * `--test-update-snapshots` only after reviewing the diff. Hydration is covered by the e2e suite.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

const ITEM = `<bb-accordion-item open heading-level="4"><span slot="summary">Soru</span><p>Cevap</p></bb-accordion-item>`;

test('bb-accordion renders Declarative Shadow DOM for its items', async (t) => {
  const result = await renderComponent('accordion', {
    attrs: { exclusive: true },
    content: ITEM,
  });
  assertDsd(result);
  assert.match(result.html, /<bb-accordion-item/);
  t.assert.snapshot(result.html);
});

test('bb-accordion-item renders its heading at the requested level and the open state', async () => {
  const result = await renderComponent('accordion', { content: ITEM });
  assertDsd(result);
  assert.match(result.html, /<h4 part="heading"/);
  assert.match(result.html, /<details[^>]*\sopen/);
});
