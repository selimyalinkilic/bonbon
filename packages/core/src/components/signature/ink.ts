export type Point = readonly [x: number, y: number];

/** What is in the pad: strokes as path data, or a typed name, in a box of that size. */
export interface Ink {
  width: number;
  height: number;
  strokes: string[];
  name: string;
}

const round = (n: number): number => Math.round(n * 10) / 10;

/** A line through the points with soft corners; a tap is a dot. */
export function toPath(points: readonly Point[]): string {
  const [first, ...rest] = points;
  if (!first) return '';
  const start = `M${round(first[0])} ${round(first[1])}`;
  if (rest.length === 0) return `${start}h.1`;
  let path = start;
  rest.forEach(([x, y], i) => {
    const next = rest[i + 1];
    // Through the middle between two points, which each point only bends.
    path += next
      ? `Q${round(x)} ${round(y)} ${round((x + next[0]) / 2)} ${round((y + next[1]) / 2)}`
      : `L${round(x)} ${round(y)}`;
  });
  return path;
}

const ESCAPES: Readonly<Record<string, string>> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
};

/** The size of a name so that it fits into the box. */
export const nameSize = ({ width, height, name }: Ink): number =>
  round(Math.min(height * 0.45, (width * 1.6) / Math.max(1, [...name].length)));

/** An address with the drawing in it, for `<img src>`; empty when there is nothing. */
export function write(ink: Ink): string {
  const { width, height, strokes, name } = ink;
  if (strokes.length === 0 && !name) return '';
  const inner = name
    ? `<text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" font-family="cursive" font-size="${nameSize(ink)}">${name.replace(/[&<>"]/g, (c) => ESCAPES[c]!)}</text>`
    : strokes.map((d) => `<path d="${d}"/>`).join('');
  const look = name
    ? ''
    : ' fill="none" stroke="black" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${round(width)}" height="${round(height)}" viewBox="0 0 ${round(width)} ${round(height)}"${look}>${inner}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** Reads what `write` wrote. Only numbers and the name are taken, never markup. */
export function read(value: string): Ink | undefined {
  let svg: string;
  try {
    svg = decodeURIComponent(value.replace(/^data:image\/svg\+xml,/, ''));
  } catch {
    return undefined;
  }
  const box = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg);
  if (!box) return undefined;
  const strokes = [...svg.matchAll(/<path d="([MLQh\d.\s-]+)"/g)].map(([, d]) => d!);
  const typed = /<text [^>]*>([^<]*)</.exec(svg)?.[1] ?? '';
  const name = Object.entries(ESCAPES)
    .reverse()
    .reduce((text, [char, code]) => text.replaceAll(code, char), typed);
  if (strokes.length === 0 && !name) return undefined;
  return { width: Number(box[1]), height: Number(box[2]), strokes: name ? [] : strokes, name };
}
