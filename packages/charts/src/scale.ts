/** The sums behind the pictures, without a page. */

/** Round numbers from `min` to `max`, about `count` of them; the ends lie on or outside. */
export function ticks(min: number, max: number, count: number): number[] {
  if (!(max > min)) max = min + 1;
  const rough = (max - min) / Math.max(1, count);
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((n) => n * power).find((n) => n >= rough) ?? rough;
  const [from, to] = [Math.floor(min / step + 1e-9), Math.ceil(max / step - 1e-9)];
  // Rounded, or 0.1 + 0.2 stands on the axis.
  return Array.from({ length: to - from + 1 }, (_, i) =>
    Number(((from + i) * step).toPrecision(12)),
  );
}

export interface Point {
  x: number;
  y: number;
}

const r = (n: number): number => Math.round(n * 100) / 100;

/** The path through the points; a smooth one never swings above or below its neighbors. */
export function linePath(points: Point[], smooth: boolean): string {
  const [first] = points;
  if (!first) return '';
  let path = `M${r(first.x)} ${r(first.y)}`;
  if (!smooth || points.length < 3) {
    for (const { x, y } of points.slice(1)) path += `L${r(x)} ${r(y)}`;
    // A point alone is still seen, as a dot.
    return points.length === 1 ? `${path}h0` : path;
  }
  const slope = points.slice(1).map((p, i) => (p.y - points[i]!.y) / (p.x - points[i]!.x));
  const tangent = points.map((_, i) => {
    const [a, b] = [slope[i - 1], slope[i]];
    if (a === undefined) return b!;
    if (b === undefined) return a;
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  points.slice(1).forEach((p, i) => {
    const from = points[i]!;
    const third = (p.x - from.x) / 3;
    path += `C${r(from.x + third)} ${r(from.y + third * tangent[i]!)} ${r(p.x - third)} ${r(p.y - third * tangent[i + 1]!)} ${r(p.x)} ${r(p.y)}`;
  });
  return path;
}

/** A piece of a ring around 0,0; `from` and `to` are shares of the whole, from the top. */
export function ringPath(from: number, to: number, outer: number, inner: number): string {
  const at = (share: number, radius: number): string => {
    const angle = share * 2 * Math.PI;
    return `${r(Math.sin(angle) * radius)} ${r(-Math.cos(angle) * radius)}`;
  };
  if (to - from > 0.9999) {
    const circle = (radius: number): string =>
      `M0 ${-radius}A${radius} ${radius} 0 1 1 0 ${radius}A${radius} ${radius} 0 1 1 0 ${-radius}Z`;
    return circle(outer) + (inner ? circle(inner) : '');
  }
  const large = to - from > 0.5 ? 1 : 0;
  const back = inner
    ? `L${at(to, inner)}A${inner} ${inner} 0 ${large} 0 ${at(from, inner)}`
    : 'L0 0';
  return `M${at(from, outer)}A${outer} ${outer} 0 ${large} 1 ${at(to, outer)}${back}Z`;
}

/** The number in a cell of a table: `$1,284`, `-3.5 %`; `null` when there is none. */
export function parseNumber(text: string): number | null {
  const found = /[-−]?[\d.,]*\d/.exec(text.replace(/\s/g, ''));
  if (!found) return null;
  const number = Number(found[0].replace('−', '-').replace(/,/g, ''));
  return Number.isFinite(number) ? number : null;
}
