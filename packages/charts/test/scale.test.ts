import assert from 'node:assert/strict';
import { test } from 'node:test';

import { linePath, parseNumber, ringPath, ticks } from '../src/scale.js';

test('ticks are round and take in both ends', () => {
  assert.deepEqual(ticks(0, 97, 5), [0, 20, 40, 60, 80, 100]);
  assert.deepEqual(ticks(0, 0.3, 3), [0, 0.1, 0.2, 0.3]);
  assert.deepEqual(ticks(-12, 30, 4), [-20, 0, 20, 40]);
  assert.deepEqual(ticks(0, 0, 4), [0, 0.25, 0.5, 0.75, 1]);
  for (const max of [1, 7, 13, 999, 1001, 123456]) {
    const all = ticks(0, max, 5);
    assert.ok(all.at(-1)! >= max && all.length >= 3 && all.length <= 7, `${max}: ${all}`);
  }
});

test('a smooth line does not swing past its points', () => {
  const path = linePath(
    [
      { x: 0, y: 10 },
      { x: 10, y: 0 },
      { x: 20, y: 0 },
      { x: 30, y: 10 },
    ],
    true,
  );
  const numbers = path.match(/-?[\d.]+/g)!.map(Number);
  assert.ok(
    numbers.filter((_, i) => i % 2).every((y) => y >= 0 && y <= 10),
    path,
  );
  assert.equal(linePath([{ x: 5, y: 5 }], false), 'M5 5h0');
  assert.equal(linePath([], true), '');
});

test('a part that is the whole is a full ring', () => {
  assert.match(ringPath(0, 1, 97, 60), /Z.*Z$/);
  assert.match(ringPath(0, 0.25, 10, 0), /L0 0Z$/);
});

test('numbers are read out of texts', () => {
  assert.deepEqual(['$1,284', '-3.5 %', '−2', 'none', '12 000', ''].map(parseNumber), [
    1284,
    -3.5,
    -2,
    null,
    12000,
    null,
  ]);
});
