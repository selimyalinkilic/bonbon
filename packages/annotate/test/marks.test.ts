import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { averages, blocks, type Corners } from '../src/annotate/cover.js';
import {
  boundsOf,
  COLORS,
  handlesOf,
  lineOf,
  move,
  parseMarks,
  piecesOf,
  pull,
  strokeOf,
  tidy,
  unitOf,
  within,
  type Mark,
  type Point,
} from '../src/annotate/marks.js';

const size = { width: 400, height: 200 };
const unit = unitOf(size);
const measure = (text: string, font: number) => text.length * font * 0.5;
const box = (...points: Point[]): Mark => ({ type: 'box', points, color: 'red', size: 2 });

describe('parseMarks', () => {
  it('keeps marks and fills in what is missing', () => {
    assert.deepEqual(
      parseMarks([
        {
          type: 'arrow',
          points: [
            [1, 2],
            [3, 4],
            [5, 6],
          ],
        },
      ]),
      [
        {
          type: 'arrow',
          points: [
            [1, 2],
            [3, 4],
          ],
          color: 'red',
          size: 2,
        },
      ],
    );
  });
  it('leaves out what is not a mark', () => {
    for (const wrong of [
      undefined,
      'x',
      [null],
      [{ type: 'script', points: [[1, 1]] }],
      [{ type: 'box', points: [[1, 1]] }],
      [{ type: 'number', points: [['1', NaN]] }],
      [{ type: 'text', points: [[1, 1]], text: '  ' }],
    ])
      assert.deepEqual(parseMarks(wrong), []);
  });
  it('does not take a color from outside the list', () => {
    const colors = ['url(x)', 'toString', 'blue'].map(
      (color) => parseMarks([{ type: 'number', points: [[1, 1]], color }])[0]!.color,
    );
    assert.deepEqual(colors, ['red', 'red', 'blue']);
  });
});

describe('geometry', () => {
  it('moves a mark as far as the picture goes', () => {
    const mark = box([10, 10], [110, 60]);
    const bounds = boundsOf(mark, unit, measure);
    assert.deepEqual(move(mark, 20, 5, bounds, size).points, [
      [30, 15],
      [130, 65],
    ]);
    assert.deepEqual(move(mark, 999, -99, bounds, size).points, [
      [300, 0],
      [400, 50],
    ]);
  });
  it('puts one that is too large at the edge', () => {
    const mark: Mark = {
      type: 'text',
      points: [[50, 50]],
      color: 'red',
      size: 3,
      text: 'x'.repeat(99),
    };
    assert.equal(move(mark, 0, 0, boundsOf(mark, unit, measure), size).points[0]![0], 0);
  });
  it('keeps points inside and sorts corners, but not those of an arrow', () => {
    assert.deepEqual(within([-5, 999], size), [0, 200]);
    assert.deepEqual(tidy(box([9, 1], [2, 8])).points, [
      [2, 1],
      [9, 8],
    ]);
    assert.deepEqual(tidy({ ...box([9, 1], [2, 8]), type: 'arrow' }).points, [
      [9, 1],
      [2, 8],
    ]);
  });
  it('pulls each corner on its own', () => {
    const mark = box([10, 10], [20, 20]);
    const handles = handlesOf(mark);
    assert.equal(handles.length, 4);
    for (const handle of handles) {
      const next = pull(mark, handle, [15, 16]);
      assert.ok(handlesOf(next).some(({ at }) => at[0] === 15 && at[1] === 16));
    }
    assert.deepEqual(mark.points, [
      [10, 10],
      [20, 20],
    ]);
  });
  it('draws a dot for a single point and a line for more', () => {
    assert.equal(strokeOf([[1, 2]]), 'M1 2h0.01');
    assert.equal(
      strokeOf([
        [0, 0],
        [2, 2],
        [4, 0],
      ]),
      'M0 0Q2 2 3 1L4 0',
    );
    assert.equal(strokeOf([]), '');
  });
  it('never makes a path with NaN, also for one without a size', () => {
    for (const type of ['arrow', 'box', 'circle', 'hide'] as const)
      assert.doesNotMatch(lineOf({ ...box([5, 5], [5, 5]), type }, unit, measure), /NaN|Infinity/);
  });
  it('takes a very long stroke', () => {
    const points = Array.from({ length: 200_000 }, (_, i): Point => [i % 400, i % 200]);
    assert.equal(boundsOf({ ...box(), type: 'draw', points }, unit, measure).width, 399);
  });
  it('says the number it is given', () => {
    const pieces = piecesOf({ ...box([50, 50]), type: 'number' }, unit, measure, 3);
    assert.ok(pieces.some((piece) => 'text' in piece && piece.text === '3'));
  });
});

it('letters can be read on every color', () => {
  const light = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((at) => {
      const c = parseInt(hex.slice(at, at + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  for (const [name, [color, on]] of Object.entries(COLORS)) {
    const [a, b] = [light(color), light(on)].sort((x, y) => y - x);
    assert.ok((a! + 0.05) / (b! + 0.05) >= 4.5, name);
  }
});

describe('hidden parts', () => {
  const side = 32;
  /** Black and white pixels, half of them black, in an order of their own. */
  const letters = (order: (x: number, y: number) => boolean) => {
    const pixels = new Uint8ClampedArray(side * side * 4).fill(255);
    for (let y = 0; y < side; y++)
      for (let x = 0; x < side; x++)
        if (order(x, y)) pixels.fill(0, (y * side + x) * 4, (y * side + x) * 4 + 3);
    return pixels;
  };
  it('two texts with the same share of ink give the same blocks', () => {
    const one = averages(
      letters((x) => x % 2 === 0),
      side,
    );
    const other = averages(
      letters((_, y) => y % 2 === 0),
      side,
    );
    assert.deepEqual(one, other);
    assert.deepEqual(blocks(one, 12, 4), blocks(other, 12, 4));
  });
  it('nothing shines through', () => {
    const grey = [90, 90, 90];
    const pixels = blocks([grey, grey, grey, grey] as Corners, 9, 5);
    for (let at = 3; at < pixels.length; at += 4) assert.equal(pixels[at], 255);
  });
});
