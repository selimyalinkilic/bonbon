import { hasDom } from './env.js';

/**
 * Set `--bb-i` on each child of `container` (0-based). Skips work when CSS `sibling-index()`
 * is supported. Returns a stop function; with `observe` it re-indexes when children change.
 */
export function staggerIndex(container: Element, observe = false): () => void {
  if (!hasDom() || CSS.supports('order', 'calc(sibling-index() * 1)')) return () => undefined;
  const run = (): void => {
    let i = 0;
    for (const c of container.children) (c as HTMLElement).style.setProperty('--bb-i', String(i++));
  };
  run();
  if (!observe) return () => undefined;
  const mo = new MutationObserver(run);
  mo.observe(container, { childList: true });
  return () => mo.disconnect();
}
