/** Feature detection for the Popover API and `popover="hint"`. */
export const supportsPopover = (): boolean =>
  typeof HTMLElement !== 'undefined' && 'popover' in HTMLElement.prototype;

export const supportsPopoverHint = (): boolean => {
  if (!supportsPopover()) return false;
  const probe = document.createElement('div');
  probe.setAttribute('popover', 'hint');
  return probe.popover === 'hint';
};

/** The value to use for a tooltip-like popover: `hint` where supported, else `manual`. */
export const hintPopoverValue = (): 'hint' | 'manual' =>
  supportsPopoverHint() ? 'hint' : 'manual';

/**
 * Give a popover or dialog that opens its closing animation in browsers without one of their own.
 * Loaded on demand, so the others do not pay for it.
 */
export function trackExit(el: HTMLElement): void {
  if (CSS.supports('overlay', 'auto')) return;
  void import('./exit.js').then(({ watchExit }) => watchExit(el));
}

/** Show or hide a popover element, tolerating missing support (falls back to `hidden`). */
export function setPopoverOpen(el: HTMLElement, open: boolean): void {
  if (supportsPopover()) {
    if (open) trackExit(el);
    if (open && !el.matches(':popover-open')) el.showPopover();
    else if (!open && el.matches(':popover-open')) el.hidePopover();
  } else {
    el.hidden = !open;
  }
}
