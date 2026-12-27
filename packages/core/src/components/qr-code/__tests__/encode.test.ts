/**
 * Unit tests for the encoder of bb-qr-code. That a reader understands all 40 sizes in all levels
 * was checked with a real one; these hold the result.
 */
import { describe, expect, it } from 'vitest';

import { drawModules, holeFor } from '../draw.js';
import { encode, type Level } from '../encode.js';

/** The level and the mask as the code itself names them. */
const formatOf = (grid: boolean[][]) => {
  const bits = [0, 1, 2, 3, 4, 5].map((x) => grid[8]![x]!);
  const read = bits.slice(0, 5).reduce((sum, on) => sum * 2 + Number(on), 0) ^ 0b10101;
  return { level: ['M', 'L', 'H', 'Q'][read >> 3], mask: read & 7 };
};

describe('encode', () => {
  it('takes the smallest size, and the best level in it', () => {
    expect(encode('a', 'L')).toHaveLength(21);
    expect(formatOf(encode('a', 'L')!).level).toBe('H');
    expect(encode('a'.repeat(14), 'M')).toHaveLength(21);
    expect(encode('a'.repeat(15), 'M')).toHaveLength(25);
  });

  it.each<[Level, number]>([
    ['L', 2953],
    ['M', 2331],
    ['Q', 1663],
    ['H', 1273],
  ])('holds as much as the standard says in level %s', (level, most) => {
    const grid = encode('a'.repeat(most), level);
    expect(grid).toHaveLength(177);
    expect(formatOf(grid!).level).toBe(level);
    expect(encode('a'.repeat(most + 1), level)).toBeUndefined();
  });

  it('counts letters outside ASCII by their bytes', () => {
    expect(encode('é'.repeat(7), 'M')).toHaveLength(21);
    expect(encode('é'.repeat(8), 'M')).toHaveLength(25);
  });

  it('draws the same code each time', () => {
    const rows = encode('https://example.com', 'M')!.map((row) =>
      row.map((on) => (on ? '#' : '.')).join(''),
    );
    expect(rows).toMatchSnapshot();
  });

  it('leaves the middle free for a logo', () => {
    const grid = encode('https://example.com', 'H')!;
    expect(holeFor(grid.length) % 2).toBe(1);
    expect(drawModules(grid, true, holeFor(grid.length)).length).toBeLessThan(
      drawModules(grid, true).length,
    );
  });
});
