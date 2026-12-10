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

test('properties use prop:, single-word events use camelCase handlers, never the removed on: namespace', () => {
  assert.match(jsx, /'prop:checked'\?: boolean/);
  assert.match(jsx, /onChange\?: \(event: Event\) => void/);
  // Solid 2's compiler rejects `on:`; a dashed event has no handler attribute (use a ref listener).
  assert.doesNotMatch(jsx, /'on:/);
  assert.doesNotMatch(jsx, /onBb[A-Z]/);
});

test('the intrinsic elements are added to the module Solid 2 types its JSX from', () => {
  assert.match(jsx, /declare module '@solidjs\/web\/jsx-runtime'/);
  assert.doesNotMatch(jsx, /declare global/);
});
