export type TourSide = 'top' | 'bottom' | 'left' | 'right';

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Size {
  width: number;
  height: number;
}

/** Space between the marked part and the card, and between the card and the edge of the screen. */
const GAP = 12;
const EDGE = 8;

const OPPOSITE: Readonly<Record<TourSide, TourSide>> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
};

const clamp = (value: number, room: number): number => Math.max(EDGE, Math.min(value, room - EDGE));

/** Space on each side of `target` that a card may use. */
function spaces(target: Box, screen: Size): Record<TourSide, number> {
  return {
    top: target.y - GAP - EDGE,
    bottom: screen.height - target.y - target.height - GAP - EDGE,
    left: target.x - GAP - EDGE,
    right: screen.width - target.x - target.width - GAP - EDGE,
  };
}

/** The wanted side, else the other one, else any with room; `undefined` when the card fits nowhere. */
export function sideFor(
  target: Box,
  card: Size,
  screen: Size,
  wanted: TourSide,
): TourSide | undefined {
  const room = spaces(target, screen);
  const order: TourSide[] = [wanted, OPPOSITE[wanted], 'bottom', 'top', 'right', 'left'];
  return order.find(
    (side) => room[side] >= (side === 'top' || side === 'bottom' ? card.height : card.width),
  );
}

/** Where the card goes. Without a target it stands in the middle of the screen. */
export function placeCard(
  target: Box | undefined,
  card: Size,
  screen: Size,
  wanted: TourSide,
): { x: number; y: number } {
  let x = (screen.width - card.width) / 2;
  let y = (screen.height - card.height) / 2;
  if (target) {
    const room = spaces(target, screen);
    const side =
      sideFor(target, card, screen, wanted) ?? (room.top > room.bottom ? 'top' : 'bottom');
    if (side === 'top' || side === 'bottom') {
      x = target.x + (target.width - card.width) / 2;
      y = side === 'top' ? target.y - GAP - card.height : target.y + target.height + GAP;
    } else {
      x = side === 'left' ? target.x - GAP - card.width : target.x + target.width + GAP;
      y = target.y + (target.height - card.height) / 2;
    }
  }
  return {
    x: Math.round(clamp(Math.min(x, screen.width - EDGE - card.width), screen.width)),
    y: Math.round(clamp(Math.min(y, screen.height - EDGE - card.height), screen.height)),
  };
}
