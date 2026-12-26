import { svg, type SVGTemplateResult } from 'lit';

/**
 * Pastels lie close together, for people who do not see all colors even more so. The order keeps
 * neighbors as far apart as it goes; from the third one on a pattern tells them apart as well.
 */
const COLORS = ['lilac', 'butter', 'sky', 'peach', 'mint', 'pink'];

/** The color of a series: its own, or the next one of the order. */
export function colorOf(index: number, own: string | undefined, alone: boolean): string {
  const name = own ?? (alone ? '' : COLORS[index % COLORS.length]!);
  if (!name) return 'var(--bb-accent)';
  return COLORS.includes(name) ? `var(--bb-${name})` : name;
}

const PATTERNS = [
  svg`<path d="M-2 2l4-4M0 8l8-8M6 10l4-4"/>`,
  svg`<circle cx="2" cy="2" r=".7"/><circle cx="6" cy="6" r=".7"/>`,
  svg`<path d="M-2 6l4 4M0 0l8 8M6-2l4 4"/>`,
  svg`<path d="M0 4h8M4 0v8"/>`,
];
/** How many series there are before a pattern repeats with the same color. */
const patternOf = (index: number): number => (index < 2 ? -1 : (index - 2) % PATTERNS.length);

/** The patterns, to be put into the `defs` of a picture. */
export const patterns = (id: string): SVGTemplateResult[] =>
  PATTERNS.map(
    (drawing, i) =>
      svg`<pattern id=${`${id}-${i}`} class="pattern" width="8" height="8" patternUnits="userSpaceOnUse">${drawing}</pattern>`,
  );

/** What lies over the color, or nothing. */
export const patternFill = (id: string, index: number, plain: boolean): string | undefined => {
  const pattern = plain ? -1 : patternOf(index);
  return pattern < 0 ? undefined : `url(#${id}-${pattern})`;
};

const MARKERS = [
  'M-4.5 0a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0Z',
  'M-4-4h8v8h-8Z',
  'M0-5.5L5.2 4h-10.4Z',
  'M0-5.8L5.8 0L0 5.8L-5.8 0Z',
  'M-5.2-4h10.4L0 5.5Z',
  'M-1.8-5h3.6v3.2H5v3.6H1.8V5h-3.6V1.8H-5v-3.6h3.2Z',
];
/** The shape of the points of a line. */
export const markerOf = (index: number): string => MARKERS[index % MARKERS.length]!;
