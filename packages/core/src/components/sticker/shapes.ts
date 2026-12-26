/** Round shapes in a box of 100: `waves` bumps between two radii. */
function round(waves: number, outer: number, inner: number, smooth: boolean): string {
  const at = (angle: number, radius: number) => {
    const a = angle - Math.PI / 2;
    return `${(50 + radius * Math.cos(a)).toFixed(1)} ${(50 + radius * Math.sin(a)).toFixed(1)}`;
  };
  const step = Math.PI / waves;
  let path = `M${at(0, outer)}`;
  for (let i = 0; i < waves; i++) {
    const a = i * 2 * step;
    path += smooth
      ? `Q${at(a + step * 0.62, outer * 1.04)} ${at(a + step, inner)}Q${at(a + step * 1.38, outer * 1.04)} ${at(a + 2 * step, outer)}`
      : `L${at(a + step, inner)}L${at(a + 2 * step, outer)}`;
  }
  return `${path}z`;
}

export const SHAPES = {
  burst: round(14, 48, 39, false),
  flower: round(8, 47, 37, true),
  seal: round(16, 47, 43, true),
  star: round(5, 49, 27, false),
  sparkle: 'M50 2C54 36 64 46 98 50 64 54 54 64 50 98 46 64 36 54 2 50 36 46 46 36 50 2z',
  heart:
    'M50 91C22 70 5 53 5 33 5 18 16 8 29 8c9 0 17 5 21 13C54 13 62 8 71 8c13 0 24 10 24 25 0 20-17 37-45 58z',
  bolt: 'M60 2L14 57h29l-6 41 49-58H55z',
  cloud: 'M27 80a20 20 0 01-3-40 27 27 0 0152-6 23 23 0 01-1 46z',
  circle: 'M50 3a47 47 0 110 94 47 47 0 010-94z',
} as const;
