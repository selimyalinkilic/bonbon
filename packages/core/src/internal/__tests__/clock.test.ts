import { expect, it } from 'vitest';

import { clock, spoken } from '../clock.js';

it('writes the time as a clock', () => {
  expect(clock(0)).toBe('0:00');
  expect(clock(75.9)).toBe('1:15');
  expect(clock(3675)).toBe('1:01:15');
  // Before the length is known, and in a live stream.
  expect(clock(Number.NaN)).toBe('0:00');
  expect(clock(Infinity)).toBe('0:00');
});

it('says the time in words', () => {
  expect(spoken(0, 'en')).toBe('0 seconds');
  expect(spoken(75, 'en')).toBe('1 minute 15 seconds');
  expect(spoken(3600, 'de')).toBe('1 Stunde');
});
