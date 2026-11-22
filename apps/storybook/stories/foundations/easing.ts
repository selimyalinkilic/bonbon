/** Samples a CSS easing value (`linear(...)` or `cubic-bezier(...)`) into SVG path points. */
export function sampleEasing(value: string, steps = 48): [number, number][] {
  const bezier = /cubic-bezier\(([^)]+)\)/.exec(value);
  if (bezier?.[1]) {
    const [x1 = 0, y1 = 0, x2 = 1, y2 = 1] = bezier[1].split(',').map(Number);
    const axis = (a: number, b: number, s: number) =>
      3 * (1 - s) * (1 - s) * s * a + 3 * (1 - s) * s * s * b + s * s * s;
    return Array.from({ length: steps + 1 }, (_, i) => {
      const s = i / steps;
      return [axis(x1, x2, s), axis(y1, y2, s)];
    });
  }
  const linear = /linear\(([^)]+)\)/.exec(value);
  if (!linear?.[1]) return [];
  const stops = linear[1].split(',').map((part) => {
    const [out, pos] = part.trim().split(/\s+/);
    return { out: Number(out), pos: pos ? Number.parseFloat(pos) / 100 : undefined };
  });
  stops.forEach((stop, i) => {
    if (stop.pos !== undefined) return;
    stop.pos = i === 0 ? 0 : i === stops.length - 1 ? 1 : undefined;
  });
  for (let i = 0; i < stops.length; i++) {
    if (stops[i]?.pos !== undefined) continue;
    let j = i;
    while (stops[j]?.pos === undefined) j++;
    const from = stops[i - 1]?.pos ?? 0;
    const to = stops[j]?.pos ?? 1;
    for (let k = i; k < j; k++)
      (stops[k] as { pos?: number }).pos = from + ((to - from) * (k - i + 1)) / (j - i + 1);
  }
  return stops.map((stop) => [stop.pos ?? 0, stop.out]);
}
