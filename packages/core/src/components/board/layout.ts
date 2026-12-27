/** A card, by its place on the board. */
export interface Card {
  top: number;
  height: number;
}

/** A column with the cards it would have if the one that is picked up was gone. */
export interface Lane {
  left: number;
  width: number;
  /** Where the first card starts. */
  top: number;
  cards: Card[];
}

/** The column under the middle of the card, else the nearest one. */
export function laneAt(lanes: readonly Lane[], middle: number): number {
  let best = 0;
  let least = Infinity;
  lanes.forEach(({ left, width }, i) => {
    const away = Math.max(left - middle, middle - left - width, 0);
    if (away < least) {
      least = away;
      best = i;
    }
  });
  return best;
}

/** Its place there: after every card whose middle its upper edge has passed. */
export function placeAt(lane: Lane, top: number): number {
  return lane.cards.filter((card) => top > card.top + card.height / 2).length;
}

/** Where a card at that place starts. */
export function topOf(lane: Lane, place: number, gap: number): number {
  const above = lane.cards[place - 1];
  return above ? above.top + above.height + gap : lane.top;
}
