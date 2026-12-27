/** Unit tests for the drawing of bb-signature. */
import { describe, expect, it } from 'vitest';

import { read, toPath, write } from '../ink.js';

describe('ink', () => {
  it('draws a dot, a line and a curve', () => {
    expect(toPath([])).toBe('');
    expect(toPath([[1, 2]])).toBe('M1 2h.1');
    expect(
      toPath([
        [0, 0],
        [10, 10],
      ]),
    ).toBe('M0 0L10 10');
    expect(
      toPath([
        [0, 0],
        [10, 10],
        [20, 0],
      ]),
    ).toBe('M0 0Q10 10 15 5L20 0');
  });

  it('reads back what it wrote', () => {
    const drawn = { width: 300, height: 160, strokes: ['M1 2h.1', 'M0 0L-1.5 10'], name: '' };
    expect(read(write(drawn))).toEqual(drawn);
    const typed = { width: 300, height: 160, strokes: [], name: 'A & "B" <i>&lt;' };
    expect(read(write(typed))).toEqual(typed);
    expect(write({ ...drawn, strokes: [] })).toBe('');
  });

  it('takes no markup and nothing broken', () => {
    expect(read('data:image/svg+xml,%')).toBeUndefined();
    expect(read('hello')).toBeUndefined();
    expect(
      read('<svg viewBox="0 0 9 9"><path d="M0 0" onload="x"/><path d="url(#a)"/></svg>'),
    ).toEqual({ width: 9, height: 9, strokes: ['M0 0'], name: '' });
  });
});
