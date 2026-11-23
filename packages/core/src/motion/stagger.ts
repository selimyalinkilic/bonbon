/** Set `--bb-i` on the children of `container` (fallback when CSS `sibling-index()` is missing). */
export function applyStagger(container: Element): void {
  if (typeof CSS !== 'undefined' && CSS.supports('order', 'calc(sibling-index() * 1)')) return;
  let i = 0;
  for (const child of container.children) {
    (child as HTMLElement).style.setProperty('--bb-i', String(i++));
  }
}
