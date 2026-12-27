import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  flipBox,
  inside,
  parseAspect,
  reshape,
  resize,
  start,
  turnBox,
  turned,
  whole,
  zoomOf,
  zoomTo,
} from '../src/cropper/box.js';

const size = { width: 400, height: 200 };

describe('box', () => {
  it('reads a shape', () => {
    assert.equal(parseAspect('16/9'), 16 / 9);
    assert.equal(parseAspect('4:3'), 4 / 3);
    assert.equal(parseAspect('1.5'), 1.5);
    for (const none of ['', '0', 'free', '1/0', '1/2/3', '-1']) assert.equal(parseAspect(none), 0);
  });

  it('starts in the middle, as large as its shape allows', () => {
    assert.deepEqual(start(size, 1), { x: 100, y: 0, width: 200, height: 200 });
    assert.deepEqual(start(size, 0), { x: 40, y: 20, width: 320, height: 160 });
  });

  it('stays in the picture', () => {
    const box = { x: 390, y: -5, width: 100, height: 50 };
    assert.deepEqual(inside(box, size), { x: 300, y: 0, width: 100, height: 50 });
  });

  it('zooms around the middle and not past the limits', () => {
    const near = zoomTo(start(size, 1), 2, size, 5);
    assert.deepEqual(near, { x: 150, y: 50, width: 100, height: 100 });
    assert.equal(zoomOf(near, size), 2);
    assert.equal(zoomOf(zoomTo(near, 99, size, 5), size), 5);
    assert.equal(zoomOf(zoomTo(near, 0, size, 5), size), 1);
  });

  it('pulls one edge, or two', () => {
    const box = { x: 100, y: 50, width: 100, height: 100 };
    assert.deepEqual(resize(box, 'e', 20, 99, size, 0, 5), { ...box, width: 120 });
    assert.deepEqual(resize(box, 'nw', -20, 10, size, 0, 5), {
      x: 80,
      y: 60,
      width: 120,
      height: 90,
    });
    // Neither out of the picture nor through the other side.
    assert.deepEqual(resize(box, 'w', -500, 0, size, 0, 5), { ...box, x: 0, width: 200 });
    assert.deepEqual(resize(box, 'w', 500, 0, size, 0, 5), { ...box, x: 120, width: 80 });
  });

  it('keeps the shape and the far corner', () => {
    const box = { x: 100, y: 50, width: 100, height: 100 };
    assert.deepEqual(resize(box, 'nw', -30, 0, size, 1, 5), {
      x: 70,
      y: 20,
      width: 130,
      height: 130,
    });
    assert.deepEqual(resize(box, 'nw', -300, 0, size, 1, 5), {
      x: 50,
      y: 0,
      width: 150,
      height: 150,
    });
  });

  it('is where it was after four turns or two flips', () => {
    const box = { x: 10, y: 20, width: 30, height: 40 };
    let now = box;
    let around = size;
    for (let i = 0; i < 4; i += 1) {
      now = turnBox(now, around);
      around = turned(around, 90);
    }
    assert.deepEqual(now, box);
    assert.deepEqual(flipBox(flipBox(box, size), size), box);
    assert.equal(flipBox(box, size).x, 360);
  });

  it('takes another shape around the same middle', () => {
    const next = reshape({ x: 100, y: 50, width: 200, height: 50 }, 1, size);
    assert.deepEqual(next, { x: 150, y: 25, width: 100, height: 100 });
  });

  it('gives whole pixels', () => {
    const box = whole({ x: 0.6, y: 199.7, width: 399.9, height: 5 }, size);
    assert.deepEqual(box, { x: 1, y: 199, width: 399, height: 1 });
  });
});
