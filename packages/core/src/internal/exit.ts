import { isReduced, readMotion } from '../motion/js/env.js';

/**
 * Exit animations of popovers and dialogs where the browser has none.
 *
 * Chromium keeps a closed popover on screen while its `display` and `overlay` transitions run.
 * Firefox 159 and WebKit 27 hide it at once. There the closed element stays displayed under
 * `data-closing` until its transitions are done; it is out of the top layer by then, so it only
 * looks open. Closing itself, its events and the focus are not delayed.
 */
const runs = new WeakMap<HTMLElement, number>();
const watched = new WeakSet<HTMLElement>();

const nextFrame = (): Promise<void> =>
  new Promise((resolve) => requestAnimationFrame(() => resolve()));

function begin(el: HTMLElement): number {
  const run = (runs.get(el) ?? 0) + 1;
  runs.set(el, run);
  return run;
}

const hostOf = (el: HTMLElement): HTMLElement => {
  const root = el.getRootNode();
  return root instanceof ShadowRoot ? (root.host as HTMLElement) : el;
};

/** Where it is without its own `translate` and `scale`, which change during the exit. */
function place(el: HTMLElement): { x: number; y: number } {
  const box = el.getBoundingClientRect();
  const { translate, transformOrigin } = getComputedStyle(el);
  const numbers = (value: string): number[] => value.split(' ').map((n) => parseFloat(n) || 0);
  const [x = 0, y = 0] = numbers(translate);
  const [originX = 0, originY = 0] = numbers(transformOrigin);
  return {
    x: box.left - x - originX * (1 - box.width / (el.offsetWidth || 1)),
    y: box.top - y - originY * (1 - box.height / (el.offsetHeight || 1)),
  };
}

/** Call right before `el` closes. */
async function holdExit(el: HTMLElement): Promise<void> {
  const host = hostOf(el);
  if (!el.isConnected || isReduced(host)) return;
  const run = begin(el);
  const from = place(el);
  const limit = readMotion(el).duration + 100;
  el.setAttribute('data-closing', '');
  Object.assign(el.style, {
    display: getComputedStyle(el).display,
    zIndex: '1000',
    pointerEvents: 'none',
  });
  // The browser places a closed dialog like a normal positioned box.
  if (el instanceof HTMLDialogElement) el.style.position = 'fixed';
  // motion.css sets it on a moving host, which makes the host the origin of `position: fixed`.
  host.style.willChange = 'auto';
  // By the next frame it is closed, and nothing was painted in between.
  await nextFrame();
  if (runs.get(el) !== run) return;
  const to = place(el);
  // An ancestor with a transform is such an origin too: rather no exit than a jump.
  if (Math.abs(to.x - from.x) < 3 && Math.abs(to.y - from.y) < 3) {
    await Promise.race([
      Promise.allSettled(el.getAnimations({ subtree: true }).map((a) => a.finished)),
      new Promise((resolve) => setTimeout(resolve, limit)),
    ]);
  }
  if (runs.get(el) === run) end(el, host);
}

function end(el: HTMLElement, host: HTMLElement): void {
  if (!el.hasAttribute('data-closing')) return;
  el.removeAttribute('data-closing');
  Object.assign(el.style, { display: '', zIndex: '', pointerEvents: '' });
  if (el instanceof HTMLDialogElement) el.style.position = '';
  host.style.willChange = '';
}

/** Call when `el` opens: a running exit is over. */
function cancelExit(el: HTMLElement): void {
  begin(el);
  end(el, hostOf(el));
}

/** Follow a popover, also when the browser closes it (light dismiss, Escape). */
export function watchExit(el: HTMLElement): void {
  if (watched.has(el)) return;
  watched.add(el);
  el.addEventListener('beforetoggle', (event) => {
    if ((event as ToggleEvent).newState === 'closed') void holdExit(el);
    else cancelExit(el);
  });
}
