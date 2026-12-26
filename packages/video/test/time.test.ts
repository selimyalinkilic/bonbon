import assert from 'node:assert/strict';
import { it } from 'node:test';

import { clock, spoken } from '../src/video/time.js';

it('writes the time as a clock', () => {
  assert.equal(clock(0), '0:00');
  assert.equal(clock(75.9), '1:15');
  assert.equal(clock(3675), '1:01:15');
  // Before the length is known, and in a live stream.
  assert.equal(clock(Number.NaN), '0:00');
  assert.equal(clock(Infinity), '0:00');
});

it('says the time in words', () => {
  assert.equal(spoken(0, 'en'), '0 seconds');
  assert.equal(spoken(75, 'en'), '1 minute 15 seconds');
  assert.equal(spoken(3600, 'de'), '1 Stunde');
});
