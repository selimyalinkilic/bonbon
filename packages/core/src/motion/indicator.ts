/** Position the sliding indicator over `active` by setting `--bb-indicator-x` and `--bb-indicator-w`. */
export function placeIndicator(
  container: HTMLElement,
  active: HTMLElement | null | undefined,
): void {
  if (!active) {
    container.style.setProperty('--bb-indicator-w', '0px');
    return;
  }
  const rtl = getComputedStyle(container).direction === 'rtl';
  const box = container.getBoundingClientRect();
  const item = active.getBoundingClientRect();
  const x = rtl ? item.right - box.right : item.left - box.left;
  container.style.setProperty('--bb-indicator-x', `${Math.round(x)}px`);
  container.style.setProperty('--bb-indicator-w', `${Math.round(item.width)}px`);
}
