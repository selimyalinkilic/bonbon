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

/** Show or hide a popover element, tolerating missing support (falls back to `hidden`). */
export function setPopoverOpen(el: HTMLElement, open: boolean): void {
  if (supportsPopover()) {
    if (open && !el.matches(':popover-open')) el.showPopover();
    else if (!open && el.matches(':popover-open')) el.hidePopover();
  } else {
    el.hidden = !open;
  }
}
