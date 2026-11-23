import { hasDom, isReduced, readMotion } from './env.js';

type VT = { finished: Promise<void> };
type StartVT = (cb: () => void | Promise<void>) => VT;

/**
 * Run `mutate` and animate the layout change of `container`'s children.
 * Light DOM uses View Transitions when available; shadow roots and browsers without
 * `startViewTransition` use FLIP with WAAPI (curve and duration from `--bb-ease`/`--bb-dur`).
 * Resolves immediately (after running `mutate`) in SSR and under reduced motion.
 */
export async function animateLayout(
  container: HTMLElement,
  mutate: () => void | Promise<void>,
): Promise<void> {
  if (!hasDom() || isReduced(container)) {
    await mutate();
    return;
  }
  const inShadow = container.getRootNode() instanceof ShadowRoot;
  const local = (container as unknown as { startViewTransition?: StartVT }).startViewTransition;
  const global = (document as unknown as { startViewTransition?: StartVT }).startViewTransition;
  const start = inShadow
    ? undefined
    : typeof local === 'function'
      ? local.bind(container)
      : typeof global === 'function'
        ? global.bind(document)
        : undefined;
  if (start) {
    await start(mutate).finished.catch(() => undefined);
    return;
  }
  await flip(container, mutate);
}

async function flip(container: HTMLElement, mutate: () => void | Promise<void>): Promise<void> {
  const rects = (): Map<Element, DOMRect> =>
    new Map(Array.from(container.children, (c) => [c, c.getBoundingClientRect()]));
  const first = rects();
  await mutate();
  const { duration, easing } = readMotion(container);
  const anims: Animation[] = [];
  for (const [child, last] of rects()) {
    const from = first.get(child);
    if (!from) continue;
    const dx = from.left - last.left;
    const dy = from.top - last.top;
    if (!dx && !dy) continue;
    anims.push(
      child.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], {
        duration,
        easing,
        fill: 'none',
      }),
    );
  }
  if (!anims.length) return;
  container.setAttribute('data-animating', '');
  let timer = 0;
  const safety = new Promise<void>((r) => {
    timer = window.setTimeout(r, duration * 2);
  });
  const done = Promise.all(anims.map((a) => a.finished.catch(() => undefined))).then(
    () => undefined,
  );
  await Promise.race([done, safety]);
  window.clearTimeout(timer);
  for (const a of anims) a.cancel();
  container.removeAttribute('data-animating');
}
