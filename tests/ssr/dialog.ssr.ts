/**
 * Server render of bb-dialog (Declarative Shadow DOM) in Node.
 *
 * Runs under Node's test runner with `tsx`; the snapshot lives next to this file. Refresh it with
 * `--test-update-snapshots` only after reviewing the diff. Focus and close behaviour in a browser
 * are covered by the e2e suite, not here.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-dialog renders Declarative Shadow DOM with its dialog, panel and close button', async (t) => {
  const result = await renderComponent('dialog', {
    attrs: { label: 'Silme onayı' },
    content: 'Bu kayıt kalıcı olarak silinecek.',
  });
  assertDsd(result);
  assert.match(result.html, /part="dialog"/);
  assert.match(result.html, /part="panel"/);
  assert.match(result.html, /part="close"/);
  assert.match(result.html, /aria-label="Silme onayı"/);
  assert.match(result.html, />Bu kayıt kalıcı olarak silinecek\.</);
  t.assert.snapshot(result.html);
});

test('bb-dialog non-dismissible renders without a close button', async () => {
  const result = await renderComponent('dialog', {
    attrs: { 'non-dismissible': true, label: 'Zorunlu güncelleme' },
    content: 'Devam etmek için güncelleyin.',
  });
  assertDsd(result);
  assert.match(result.html, /non-dismissible/);
  assert.doesNotMatch(result.html, /part="close"/);
});
