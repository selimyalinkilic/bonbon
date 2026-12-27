/** Unit tests for the arithmetic of bb-countdown. */
import { describe, expect, it } from 'vitest';

import { nameOf, parseUnits, split } from '../split.js';

describe('countdown', () => {
  it('splits the time over the units', () => {
    expect(split(90061, ['days', 'hours', 'minutes', 'seconds'])).toEqual([1, 1, 1, 1]);
    expect(split(90061, ['hours', 'minutes', 'seconds'])).toEqual([25, 1, 1]);
    expect(split(0.2, ['minutes', 'seconds'])).toEqual([0, 1]);
    expect(split(-5, ['seconds'])).toEqual([0]);
  });

  it('counts the last minute until it is over', () => {
    expect(split(30, ['hours', 'minutes'])).toEqual([0, 1]);
    expect(split(0, ['hours', 'minutes'])).toEqual([0, 0]);
  });

  it('reads the units in any order', () => {
    expect(parseUnits('seconds, minutes')).toEqual(['minutes', 'seconds']);
    expect(parseUnits('weeks')).toHaveLength(4);
  });

  it('names a unit in the language', () => {
    expect(nameOf(1, 'days', 'en')).toBe('day');
    expect(nameOf(2, 'days', 'en')).toBe('days');
    expect(nameOf(2, 'hours', 'de')).toBe('Stunden');
  });
});
