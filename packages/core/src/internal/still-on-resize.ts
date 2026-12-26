import { isServer } from 'lit';

/**
 * Sets `data-resizing` on the host for the frame in which its width changes. A part whose place
 * depends on the width would otherwise slide to it, and stick out of a page that became narrower.
 * Call it once, in the constructor.
 */
export const stillOnResize = (host: HTMLElement): void => {
  if (isServer) return;
  let last = 0;
  new ResizeObserver(() => {
    const width = host.offsetWidth;
    if (last && last !== width) {
      host.toggleAttribute('data-resizing', true);
      requestAnimationFrame(() => host.removeAttribute('data-resizing'));
    }
    last = width;
  }).observe(host);
};
