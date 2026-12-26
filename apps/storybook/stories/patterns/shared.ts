/** Shared layout strings for the pattern stories. Tokens only. */
export const page =
  'box-sizing:border-box;max-inline-size:44rem;margin-inline:auto;padding:var(--bb-space-5);display:grid;gap:var(--bb-space-5);color:var(--bb-ink)';

export const card =
  'display:grid;gap:var(--bb-space-4);padding:var(--bb-space-5);border:2px solid var(--bb-line);border-radius:var(--bb-radius-md);background:var(--bb-surface);color:var(--bb-ink)';

export const row = 'display:flex;flex-wrap:wrap;gap:var(--bb-space-3);align-items:center';

export const heading = 'margin:0;font:var(--bb-text-title)';
export const subheading = 'margin:0;font:var(--bb-text-label)';
export const note = 'margin:0;font:var(--bb-text-body);color:var(--bb-ink-2)';
export const output =
  'display:block;margin:0;padding:var(--bb-space-3);border:2px solid var(--bb-line);border-radius:var(--bb-radius-sm);background:var(--bb-bg);color:var(--bb-ink);font:var(--bb-text-code);white-space:pre-wrap;overflow-wrap:anywhere';

/** The deepest focused element, looking through open shadow roots. */
export function deepActive(): Element | null {
  let el: Element | null = document.activeElement;
  while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
  return el;
}

/** Resolves the native control inside a Bonbon element. */
export function inner<T extends Element>(host: Element | null, selector: string): T {
  const found = host?.shadowRoot?.querySelector<T>(selector);
  if (!found) throw new Error(`not found in shadow root: ${selector}`);
  return found;
}

/**
 * Resolves once every finite animation and transition on the page has finished.
 * Axe runs right after a play function; a theme switch still fading would read as low contrast.
 */
export async function settleAnimations(timeout = 3000): Promise<void> {
  const deadline = performance.now() + timeout;
  for (;;) {
    const running = document
      .getAnimations()
      .filter(
        (a) => a.effect?.getComputedTiming().iterations !== Infinity && a.playState === 'running',
      );
    if (running.length === 0 || performance.now() > deadline) return;
    await Promise.allSettled(running.map((a) => a.finished));
  }
}
