export { animateLayout } from './animate-layout.js';
export { themeReveal } from './theme-reveal.js';
export { staggerIndex } from './stagger.js';
import type { CelebrateOptions } from './celebrate.js';

export type { CelebrateOptions };

/** Lazy wrapper: the confetti code is only fetched when first called. */
export async function celebrate(el: Element, opts?: CelebrateOptions): Promise<void> {
  const m = await import('./celebrate.js');
  return m.celebrate(el, opts);
}
