type Grid = readonly (readonly boolean[])[];

/** The large squares in three corners, which are drawn as one piece. */
const inCorner = (x: number, y: number, width: number): boolean =>
  (x < 7 && y < 7) || (x >= width - 7 && y < 7) || (x < 7 && y >= width - 7);

/** Side of the square in the middle that a logo takes, in modules; odd like the width. */
export const holeFor = (width: number): number => Math.floor((width * 0.24) / 2) * 2 + 1;

/** The modules as one path: joined to bars, or each a dot. */
export function drawModules(grid: Grid, dots: boolean, hole = 0): string {
  const width = grid.length;
  const from = (width - hole) / 2;
  const free = (x: number, y: number) =>
    hole > 0 && x >= from && x < from + hole && y >= from && y < from + hole;
  let path = '';
  grid.forEach((row, y) => {
    for (let x = 0; x < width; x += 1) {
      const on = (at: number) => row[at] && !inCorner(at, y, width) && !free(at, y);
      if (!on(x)) continue;
      if (dots) {
        path += `M${x + 0.05} ${y + 0.5}a.45.45 0 1 0 .9 0a.45.45 0 1 0-.9 0`;
        continue;
      }
      let end = x + 1;
      while (end < width && on(end)) end += 1;
      path += `M${x} ${y}h${end - x}v1H${x}z`;
      x = end;
    }
  });
  return path;
}

/** The three corners: a ring around a square, with round edges when wanted. */
export function drawCorners(width: number, round: boolean): string {
  const box = (x: number, y: number, side: number, r: number): string => {
    const line = side - 2 * r;
    return `M${x + r} ${y}h${line}a${r} ${r} 0 0 1 ${r} ${r}v${line}a${r} ${r} 0 0 1-${r} ${r}h-${line}a${r} ${r} 0 0 1-${r}-${r}v-${line}a${r} ${r} 0 0 1 ${r}-${r}z`;
  };
  return [
    [0, 0],
    [width - 7, 0],
    [0, width - 7],
  ]
    .map(
      ([x, y]) =>
        box(x!, y!, 7, round ? 2 : 0) +
        box(x! + 1, y! + 1, 5, round ? 1.25 : 0) +
        box(x! + 2, y! + 2, 3, round ? 0.9 : 0),
    )
    .join('');
}
