/** Unit tests for the color helpers. */
import { describe, expect, it } from 'vitest';

import { asHex, toHex, toHsv } from '../color.js';

describe('colors', () => {
  it('reads what people type', () => {
    expect(
      ['#CDB4FF', 'cdb4ff', '#abc', 'abc', 'rgb(205, 180, 255)', '205,180,255', ' #fff '].map(
        asHex,
      ),
    ).toEqual(['#cdb4ff', '#cdb4ff', '#aabbcc', '#aabbcc', '#cdb4ff', '', '#ffffff']);
    expect(['', 'red', '#12345', '#ggg', 'rgb(1,2,300)'].map(asHex)).toEqual(['', '', '', '', '']);
  });

  it('goes to hue, saturation and value and back without a change', () => {
    for (const hex of [
      '#000000',
      '#ffffff',
      '#ff0000',
      '#00ff00',
      '#0000ff',
      '#cdb4ff',
      '#123456',
      '#7f7f80',
      '#fe01fd',
    ])
      expect(toHex(toHsv(hex)), hex).toBe(hex);
    expect(toHsv('#00ff00')).toEqual({ h: 120, s: 1, v: 1 });
  });
});
