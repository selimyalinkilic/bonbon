/** True when running in a browser with a DOM (false during SSR). */
export const hasDom = (): boolean =>
  typeof document !== 'undefined' && typeof window !== 'undefined';

/** True when motion should be skipped: SSR, `prefers-reduced-motion`, or `data-motion="reduced"`. */
export function isReduced(el?: Element | null): boolean {
  if (!hasDom()) return true;
  const forced = (el ?? document.documentElement).closest?.('[data-motion]');
  if (forced) return forced.getAttribute('data-motion') === 'reduced';
  if (document.documentElement.getAttribute('data-motion') === 'reduced') return true;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/** Resolve the current `--bb-dur` (ms) and `--bb-ease` for `el` through a throwaway probe. */
export function readMotion(el: Element): { duration: number; easing: string } {
  const probe = document.createElement('span');
  probe.style.cssText =
    'position:absolute;visibility:hidden;pointer-events:none;transition:0s;' +
    'transition-duration:var(--bb-dur,.42s);transition-timing-function:var(--bb-ease,ease)';
  // Inside the shadow root when there is one: a light DOM child would fire slotchange on the host,
  // and a host that re-measures on slotchange (the toast region) would loop forever.
  const holder: ParentNode = el.shadowRoot ?? el;
  holder.appendChild(probe);
  const cs = getComputedStyle(probe);
  const raw = cs.transitionDuration.split(',')[0]?.trim() ?? '0.42s';
  const duration = raw.endsWith('ms') ? parseFloat(raw) : parseFloat(raw) * 1000;
  const easing = cs.transitionTimingFunction || 'ease';
  probe.remove();
  return { duration: Number.isFinite(duration) && duration > 0 ? duration : 420, easing };
}
