/** What is drawn on the picture, and the geometry of it. All numbers are pixels of the picture. */

export type Point = [x: number, y: number];
export type MarkType = 'arrow' | 'box' | 'circle' | 'draw' | 'text' | 'number' | 'hide';
export type MarkColor = 'red' | 'yellow' | 'green' | 'blue' | 'black' | 'white';

/** What a pointer does: choose a mark, or draw one. */
export type Tool = 'select' | MarkType;
/** Thin, medium or thick. */
export type Thickness = 1 | 2 | 3;

/** One thing on the picture. It is plain JSON, so it can be stored and set again. */
export interface Mark {
  type: MarkType;
  /** Two for `arrow` (it points at the second), `box`, `circle` and `hide`; one for `text` and `number`. */
  points: Point[];
  color: MarkColor;
  /** 1 thin, 2 medium, 3 thick. */
  size: Thickness;
  /** What a `text` says. */
  text?: string;
}

export interface Size {
  width: number;
  height: number;
}
export interface Rect extends Size {
  x: number;
  y: number;
}

/** A line, a filled shape or some letters; the screen and the file draw the same ones. */
export type Piece =
  { d: string; fill: string } | { d: string; stroke: string; width: number } | Letters;
export interface Letters {
  text: string;
  x: number;
  y: number;
  /** Height of the font. */
  font: number;
  fill: string;
}

/** Width of a text in a font of this height. */
export type Measure = (text: string, font: number) => number;

export const TYPES: readonly MarkType[] = [
  'arrow',
  'box',
  'circle',
  'draw',
  'text',
  'number',
  'hide',
];

/** The color and what is read on it. They are in the file as well, so the theme does not change them. */
export const COLORS: Readonly<Record<MarkColor, readonly [color: string, on: string]>> = {
  red: ['#d62839', '#ffffff'],
  yellow: ['#ffd23f', '#2b2640'],
  green: ['#237a35', '#ffffff'],
  blue: ['#2f5fe0', '#ffffff'],
  black: ['#2b2640', '#ffffff'],
  white: ['#ffffff', '#2b2640'],
};

const THICK = [0, 0.7, 1.2, 2] as const;
const FONT = [0, 4.5, 6.5, 10] as const;

/** Marks look the same on a small and on a large picture: this is the measure for all of them. */
export const unitOf = ({ width, height }: Size): number => Math.max(width, height) / 160;

const round = (value: number): number => Math.round(value * 10) / 10;
const clamp = (value: number, max: number): number => Math.min(Math.max(value, 0), max);

export const isPair = (type: MarkType): boolean =>
  type === 'arrow' || type === 'box' || type === 'circle' || type === 'hide';

/** Take what was stored somewhere; what is not a mark is left out. */
export function parseMarks(value: unknown): Mark[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((one: Partial<Mark> | null): Mark[] => {
    if (!one || !TYPES.includes(one.type as MarkType) || !Array.isArray(one.points)) return [];
    const type = one.type as MarkType;
    const points = one.points
      .filter((at) => Array.isArray(at) && Number.isFinite(at[0]) && Number.isFinite(at[1]))
      .map(([x, y]): Point => [x, y]);
    const wanted = isPair(type) ? 2 : 1;
    if (points.length < wanted) return [];
    const text = typeof one.text === 'string' ? one.text.trim() : '';
    if (type === 'text' && !text) return [];
    return [
      {
        type,
        points: type === 'draw' ? points : points.slice(0, wanted),
        color: Object.hasOwn(COLORS, one.color ?? '') ? one.color! : 'red',
        size: one.size === 1 || one.size === 3 ? one.size : 2,
        ...(type === 'text' ? { text } : {}),
      },
    ];
  });
}

/** The room a mark takes. */
export function boundsOf(mark: Mark, unit: number, measure: Measure): Rect {
  const [first] = mark.points;
  const [x, y] = first!;
  const font = FONT[mark.size] * unit;
  if (mark.type === 'text') {
    const width = measure(mark.text ?? '', font) + font;
    return { x, y, width, height: font * 1.6 };
  }
  if (mark.type === 'number') {
    const r = font * 0.85;
    return { x: x - r, y: y - r, width: 2 * r, height: 2 * r };
  }
  const xs = mark.points.map((at) => at[0]);
  const ys = mark.points.map((at) => at[1]);
  // One by one: a long stroke has more points than a call may have arguments.
  const low = (all: number[]) => all.reduce((a, b) => Math.min(a, b));
  const high = (all: number[]) => all.reduce((a, b) => Math.max(a, b));
  const [left, top] = [low(xs), low(ys)];
  return { x: left, y: top, width: high(xs) - left, height: high(ys) - top };
}

/** Move a mark, but not out of the picture. */
export function move(mark: Mark, dx: number, dy: number, box: Rect, size: Size): Mark {
  const keep = (at: number, by: number, own: number, room: number) =>
    own >= room ? clamp(at + by, 0) - at : clamp(at + by, room - own) - at;
  const x = keep(box.x, dx, box.width, size.width);
  const y = keep(box.y, dy, box.height, size.height);
  return { ...mark, points: mark.points.map((at): Point => [round(at[0] + x), round(at[1] + y)]) };
}

export const within = ([x, y]: Point, { width, height }: Size): Point => [
  round(clamp(x, width)),
  round(clamp(y, height)),
];

/** The corners of a pair, as `[left, top], [right, bottom]`; an arrow keeps its direction. */
export function tidy(mark: Mark): Mark {
  if (!isPair(mark.type) || mark.type === 'arrow') return mark;
  const [[a, b], [c, d]] = mark.points as [Point, Point];
  return {
    ...mark,
    points: [
      [Math.min(a, c), Math.min(b, d)],
      [Math.max(a, c), Math.max(b, d)],
    ],
  };
}

/** The four corners of a rectangle, or both ends of an arrow; each says which numbers it changes. */
export function handlesOf(mark: Mark): { at: Point; x: 0 | 1; y: 0 | 1 }[] {
  if (!isPair(mark.type)) return [];
  const [a, b] = mark.points as [Point, Point];
  const both = [
    { at: a, x: 0, y: 0 },
    { at: b, x: 1, y: 1 },
  ] as const;
  if (mark.type === 'arrow') return [...both];
  return [...both, { at: [b[0], a[1]], x: 1, y: 0 }, { at: [a[0], b[1]], x: 0, y: 1 }];
}

/** Pull a handle to another place. */
export function pull(mark: Mark, handle: { x: 0 | 1; y: 0 | 1 }, to: Point): Mark {
  const points = mark.points.map((at): Point => [...at]);
  points[handle.x]![0] = to[0];
  points[handle.y]![1] = to[1];
  return { ...mark, points };
}

const roundRect = ({ x, y, width: w, height: h }: Rect, r: number): string =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;

const ellipse = ({ x, y, width, height }: Rect): string => {
  const [rx, ry] = [width / 2, height / 2];
  return `M${x} ${y + ry}a${rx} ${ry} 0 1 1 ${width} 0a${rx} ${ry} 0 1 1 ${-width} 0z`;
};

/** A smooth line through the points. */
export function strokeOf(points: readonly Point[]): string {
  const [first, ...rest] = points;
  if (!first) return '';
  let d = `M${first[0]} ${first[1]}`;
  if (rest.length === 0) return `${d}h0.01`;
  rest.forEach(([x, y], index) => {
    const next = rest[index + 1];
    d += next ? `Q${x} ${y} ${(x + next[0]) / 2} ${(y + next[1]) / 2}` : `L${x} ${y}`;
  });
  return d;
}

/** The line of a mark: its outline, or the arrow with its head. */
export function lineOf(mark: Mark, unit: number, measure: Measure): string {
  const box = boundsOf(mark, unit, measure);
  if (mark.type === 'draw') return strokeOf(mark.points);
  if (mark.type === 'circle' || mark.type === 'number') return ellipse(box);
  if (mark.type === 'arrow') {
    const [[x, y], [x2, y2]] = mark.points as [Point, Point];
    const long = Math.hypot(x2 - x, y2 - y);
    const head = Math.min(THICK[mark.size] * unit * 4.5, long * 0.6);
    const angle = Math.atan2(y2 - y, x2 - x);
    const side = (by: number) =>
      `${x2 - head * Math.cos(angle + by)} ${y2 - head * Math.sin(angle + by)}`;
    return `M${x} ${y}L${x2} ${y2}M${side(0.6)}L${x2} ${y2}L${side(-0.6)}`;
  }
  const r = mark.type === 'hide' ? 0 : mark.type === 'text' ? box.height * 0.3 : unit * 1.5;
  return roundRect(box, Math.min(r, box.width / 2, box.height / 2));
}

/** What to draw for a mark, from back to front. `at` is the place of a `number` among its kind. */
export function piecesOf(mark: Mark, unit: number, measure: Measure, at = 1): Piece[] {
  const [color, on] = COLORS[mark.color];
  const d = lineOf(mark, unit, measure);
  const box = boundsOf(mark, unit, measure);
  const edge = 0.4 * unit;
  const font = FONT[mark.size] * unit;
  const letters = (text: string, height: number): Piece => ({
    text,
    x: box.x + box.width / 2,
    y: box.y + box.height / 2,
    font: height,
    fill: on,
  });
  switch (mark.type) {
    case 'hide':
      return [];
    case 'text':
    case 'number':
      return [
        { d, stroke: on, width: 2 * edge },
        { d, fill: color },
        mark.type === 'text'
          ? letters(mark.text ?? '', font)
          : letters(String(at), at > 99 ? font * 0.65 : font),
      ];
    default: {
      const width = THICK[mark.size] * unit;
      // The edge sets it off on a picture of the same color.
      return [
        { d, stroke: on, width: width + 2 * edge },
        { d, stroke: color, width },
      ];
    }
  }
}
