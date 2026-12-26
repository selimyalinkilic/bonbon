/**
 * The page numbers to show, with `0` for a gap: `1 0 4 5 6 0 20`. The list keeps its length while
 * the page changes, so the buttons do not move away under the pointer, and a gap never hides just
 * one page.
 */
export function pageList(page: number, total: number, around: number): number[] {
  const range = (from: number, to: number) =>
    Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
  // Both ends, two gaps, the page itself and its neighbors.
  const room = around * 2 + 5;
  if (total <= room) return range(1, total);
  const side = room - 2;
  if (page <= around + 3) return [...range(1, side), 0, total];
  if (page >= total - around - 2) return [1, 0, ...range(total - side + 1, total)];
  return [1, 0, ...range(page - around, page + around), 0, total];
}
