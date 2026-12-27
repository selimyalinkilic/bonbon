/** The arithmetic of the frame. All in pixels of the picture as it is turned. */
export interface Size {
  width: number;
  height: number;
}
export interface Box extends Size {
  x: number;
  y: number;
}
/** Quarter turns to the right. */
export type Turn = 0 | 90 | 180 | 270;

/** Which edges a handle moves: `n`, `se` and so on, by the compass. */
export type Handle = 'n' | 'e' | 's' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), Math.max(min, max));

/** `16/9`, `1.5` or `4:3` as a number; 0 for a frame of any shape. */
export function parseAspect(text: string): number {
  const [a, b = 1, more] = text.split(/[/:]/).map(Number);
  const ratio = a! / b;
  return more === undefined && Number.isFinite(ratio) && ratio > 0 ? ratio : 0;
}

/** The picture after quarter turns. */
export const turned = ({ width, height }: Size, turn: Turn): Size =>
  turn % 180 === 0 ? { width, height } : { width: height, height: width };

/** The largest size of that shape in the picture. */
export function largest(size: Size, ratio: number): Size {
  const width = Math.min(size.width, size.height * ratio);
  return { width, height: width / ratio };
}

/** Back into the picture, without a change of the size. */
export const inside = (box: Box, size: Size): Box => ({
  ...box,
  x: clamp(box.x, 0, size.width - box.width),
  y: clamp(box.y, 0, size.height - box.height),
});

/** Another size around the same middle. */
export const around = (box: Box, next: Size, size: Size): Box =>
  inside(
    {
      ...next,
      x: box.x + (box.width - next.width) / 2,
      y: box.y + (box.height - next.height) / 2,
    },
    size,
  );

/** How far it is zoomed in: 1 for the largest frame of its shape. */
export const zoomOf = (box: Box, size: Size): number =>
  largest(size, box.width / box.height).width / box.width;

export function zoomTo(box: Box, zoom: number, size: Size, max: number): Box {
  const full = largest(size, box.width / box.height);
  const by = clamp(zoom, 1, max);
  return around(box, { width: full.width / by, height: full.height / by }, size);
}

/** What a new picture starts with. */
export function start(size: Size, ratio: number): Box {
  // A frame of any shape shows its handles inside the picture, one with a shape takes all it can.
  const next = ratio
    ? largest(size, ratio)
    : { width: size.width * 0.8, height: size.height * 0.8 };
  return around({ x: 0, y: 0, ...size }, next, size);
}

/** The shape changed: about as much of the picture as before, around the same middle. */
export function reshape(box: Box, ratio: number, size: Size): Box {
  if (!ratio) return inside(box, size);
  const full = largest(size, ratio);
  const width = Math.min(full.width, Math.sqrt(box.width * box.height * ratio));
  return around(box, { width, height: width / ratio }, size);
}

/** Pull a handle by that much. With a ratio the shape stays, and the far corner stands still. */
export function resize(
  box: Box,
  handle: Handle,
  dx: number,
  dy: number,
  size: Size,
  ratio: number,
  max: number,
): Box {
  const west = handle.includes('w');
  const north = handle.includes('n');
  const across = west || handle.includes('e');
  const down = north || handle.includes('s');
  const right = box.x + box.width;
  const bottom = box.y + box.height;
  const roomX = west ? right : size.width - box.x;
  const roomY = north ? bottom : size.height - box.y;
  let width = across ? box.width + (west ? -dx : dx) : box.width;
  let height = down ? box.height + (north ? -dy : dy) : box.height;
  if (ratio) {
    const least = largest(size, ratio).width / max;
    width = clamp(Math.max(width, height * ratio), least, Math.min(roomX, roomY * ratio));
    height = width / ratio;
  } else {
    width = clamp(width, size.width / max, roomX);
    height = clamp(height, size.height / max, roomY);
  }
  return { x: west ? right - width : box.x, y: north ? bottom - height : box.y, width, height };
}

/** The same part of the picture after a quarter turn to the right; `size` is that before it. */
export const turnBox = (box: Box, size: Size): Box => ({
  x: size.height - box.y - box.height,
  y: box.x,
  width: box.height,
  height: box.width,
});

export const flipBox = (box: Box, size: Size): Box => ({
  ...box,
  x: size.width - box.x - box.width,
});

/** Whole pixels, and none outside of the picture. */
export function whole(box: Box, size: Size): Box {
  const x = Math.min(Math.round(box.x), Math.floor(size.width) - 1);
  const y = Math.min(Math.round(box.y), Math.floor(size.height) - 1);
  return {
    x,
    y,
    width: clamp(Math.round(box.width), 1, Math.floor(size.width) - x),
    height: clamp(Math.round(box.height), 1, Math.floor(size.height) - y),
  };
}
