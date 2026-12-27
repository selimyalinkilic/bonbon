/** Unit tests for the placement of the card of bb-tour. */
import { describe, expect, it } from 'vitest';

import { placeCard, sideFor } from '../place.js';

const screen = { width: 1000, height: 600 };
const card = { width: 300, height: 150 };

describe('placeCard', () => {
  it('stands beside the part on the wanted side', () => {
    const target = { x: 400, y: 250, width: 100, height: 50 };
    expect(placeCard(target, card, screen, 'bottom')).toEqual({ x: 300, y: 312 });
    expect(placeCard(target, card, screen, 'top')).toEqual({ x: 300, y: 88 });
    expect(placeCard(target, card, screen, 'left')).toEqual({ x: 88, y: 200 });
    expect(placeCard(target, card, screen, 'right')).toEqual({ x: 512, y: 200 });
  });

  it('takes the other side, then any, when there is no room', () => {
    const low = { x: 400, y: 540, width: 100, height: 50 };
    expect(sideFor(low, card, screen, 'bottom')).toBe('top');
    const tall = { x: 0, y: 0, width: 100, height: 600 };
    expect(sideFor(tall, card, screen, 'bottom')).toBe('right');
  });

  it('never leaves the screen, even over a part that fills it', () => {
    const corner = { x: 960, y: 10, width: 30, height: 30 };
    expect(placeCard(corner, card, screen, 'bottom').x).toBe(692);
    const all = { x: 0, y: 0, width: 1000, height: 600 };
    expect(sideFor(all, card, screen, 'bottom')).toBeUndefined();
    expect(placeCard(all, card, screen, 'bottom')).toEqual({ x: 350, y: 442 });
  });

  it('is in the middle without a part', () => {
    expect(placeCard(undefined, card, screen, 'top')).toEqual({ x: 350, y: 225 });
  });
});
