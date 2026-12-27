/** Unit tests for the waveform of bb-audio. */
import { describe, expect, it } from 'vitest';

import { parsePeaks, toPeaks } from '../peaks.js';

describe('peaks', () => {
  it('reads numbers and drops the rest', () => {
    expect(parsePeaks('0.2, 1 .5,x,3,-1')).toEqual([0.2, 1, 0.5, 1, 0]);
    expect(parsePeaks('')).toEqual([]);
  });

  it('takes the loudest of each part, up to 1', () => {
    expect(toPeaks([0.1, -0.5, 0.2, 0.25], 2)).toEqual([1, 0.5]);
    expect(toPeaks([0, 0], 2)).toEqual([0, 0]);
    expect(toPeaks([], 2)).toEqual([]);
    expect(toPeaks([0.5], 2)).toHaveLength(2);
  });
});
