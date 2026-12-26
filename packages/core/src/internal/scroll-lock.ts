/** Elements that hold the page still, for example two open dialogs. */
const holders = new Set<Element>();
let before = { overflow: '', scrollbarGutter: '' };

/** Keep the page behind a modal from scrolling, until `unlockScroll()` for every element that asked. */
export function lockScroll(holder: Element): void {
  if (holders.size === 0) {
    const root = document.documentElement;
    const { overflow, scrollbarGutter } = root.style;
    before = { overflow, scrollbarGutter };
    // A scrollbar with a width of its own leaves a gap, or the page would jump sideways.
    if (innerWidth > root.clientWidth) root.style.scrollbarGutter = 'stable';
    root.style.overflow = 'hidden';
  }
  holders.add(holder);
}

export function unlockScroll(holder: Element): void {
  if (holders.delete(holder) && holders.size === 0) {
    Object.assign(document.documentElement.style, before);
  }
}
