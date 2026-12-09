import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const jsx = readFileSync(join(import.meta.dirname, '..', 'src', 'generated', 'jsx.ts'), 'utf8');

test('every element is in the intrinsic element map', () => {
  for (const tag of [
    'bb-button',
    'bb-switch',
    'bb-radio-group',
    'bb-accordion-item',
    'bb-option',
    'bb-tab-panel',
  ]) {
    assert.ok(jsx.includes(`'${tag}': Bb`), tag);
  }
});

test('events and properties have the prop: and on: namespaced forms', () => {
  assert.match(jsx, /'prop:checked'\?: boolean/);
  assert.match(jsx, /'on:bb-request-close'\?:\s*\(\s*event: CustomEvent</);
});
