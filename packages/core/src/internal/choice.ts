/**
 * Moving without dragging (WCAG 2.5.7): something is picked up with one click, and the next click on
 * the page says where it goes. Listens until `signal` aborts.
 */
export function awaitChoice(
  signal: AbortSignal,
  /** Returns true when the click was the answer; it is then no click for the page. */
  onClick: (event: MouseEvent) => boolean,
  onEscape: () => void,
): void {
  const use = (event: Event): void => {
    event.preventDefault();
    event.stopPropagation();
  };
  document.addEventListener('click', (event) => onClick(event) && use(event), {
    signal,
    capture: true,
  });
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape') return;
      use(event);
      onEscape();
    },
    { signal, capture: true },
  );
}
