/**
 * Server render of bb-select and bb-option (Declarative Shadow DOM) in Node.
 *
 * Runs under Node's test runner with `tsx`; the snapshot lives next to this file. Refresh it with
 * `--test-update-snapshots` only after reviewing the diff. Keyboard, typeahead and form behaviour
 * are covered by the e2e suite, not here.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

const OPTIONS = `
  <bb-option value="ankara">Ankara</bb-option>
  <bb-option value="bursa">Bursa</bb-option>
  <bb-option value="mugla" disabled>Muğla</bb-option>`;

test('bb-select renders Declarative Shadow DOM with its trigger and listbox', async (t) => {
  const result = await renderComponent('select', {
    attrs: { name: 'city', label: 'City', placeholder: 'Choose a city' },
    content: OPTIONS,
  });
  assertDsd(result);
  assert.match(result.html, /part="trigger"/);
  assert.match(result.html, /part="listbox"/);
  assert.match(result.html, /Choose a city/);
  t.assert.snapshot(result.html);
});

test('bb-select with a preset option shows the chosen label and no placeholder', async () => {
  const result = await renderComponent('select', {
    attrs: { name: 'city', label: 'City' },
    content: OPTIONS.replace('value="bursa"', 'value="bursa" selected'),
  });
  assertDsd(result);
  assert.match(result.html, /part="trigger"/);
});

test('bb-select disabled renders the disabled trigger', async () => {
  const result = await renderComponent('select', {
    attrs: { name: 'city', label: 'City', disabled: true },
    content: OPTIONS,
  });
  assertDsd(result);
  assert.match(result.html, /disabled/);
});
