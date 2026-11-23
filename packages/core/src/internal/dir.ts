export type ArrowKey = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown';

/** True when the element's computed direction is right-to-left (follows `dir` through shadow roots). */
export function isRtl(el: Element): boolean {
  return getComputedStyle(el).direction === 'rtl';
}

/**
 * Map a physical arrow key to a logical step for a horizontal widget: `-1` previous, `1` next,
 * `0` not a horizontal key. In RTL, ArrowLeft advances (APG). Vertical keys are never mirrored.
 */
export function logicalStep(key: string, rtl: boolean): -1 | 0 | 1 {
  if (key === 'ArrowRight') return rtl ? -1 : 1;
  if (key === 'ArrowLeft') return rtl ? 1 : -1;
  return 0;
}

/** Physical arrow key that a logical "previous"/"next" press corresponds to. */
export function arrowFor(step: -1 | 1, rtl: boolean): ArrowKey {
  return (step === 1) !== rtl ? 'ArrowRight' : 'ArrowLeft';
}

/** Inline-axis arrow-key flipping: returns the key as it would act in LTR. */
export function normalizeArrow(key: string, rtl: boolean): string {
  if (!rtl) return key;
  if (key === 'ArrowLeft') return 'ArrowRight';
  if (key === 'ArrowRight') return 'ArrowLeft';
  return key;
}
