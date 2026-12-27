/** Unit tests for the places of the cards of bb-board. */
import { describe, expect, it } from 'vitest';

import { laneAt, placeAt, topOf, type Lane } from '../layout.js';

const lane = (left: number, heights: number[]): Lane => {
  let top = 50;
  const cards = heights.map((height) => {
    const card = { top, height };
    top += height + 10;
    return card;
  });
  return { left, width: 200, top: 50, cards };
};

describe('board layout', () => {
  it('finds the column under a card, or the nearest one', () => {
    const lanes = [lane(0, []), lane(220, []), lane(440, [])];
    expect(laneAt(lanes, 100)).toBe(0);
    expect(laneAt(lanes, 215)).toBe(1);
    expect(laneAt(lanes, -80)).toBe(0);
    expect(laneAt(lanes, 2000)).toBe(2);
  });

  it('gives a card that has not moved its own place', () => {
    const one = lane(0, [40, 80, 40]);
    for (const place of [0, 1, 2, 3]) expect(placeAt(one, topOf(one, place, 10))).toBe(place);
  });

  it('takes the next place after half of a card', () => {
    const one = lane(0, [40, 40]);
    expect(placeAt(one, 69)).toBe(0);
    expect(placeAt(one, 71)).toBe(1);
    expect(placeAt(lane(0, []), 900)).toBe(0);
  });
});
