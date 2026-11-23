import { hasDom, isReduced } from './env.js';

type StartVT = (cb: () => void | Promise<void>) => {
  ready: Promise<void>;
  finished: Promise<void>;
};

/** Circular View Transition wipe from (x, y) while `apply` changes the theme. */
export async function themeReveal(
  x: number,
  y: number,
  apply: () => void | Promise<void>,
): Promise<void> {
  const start = hasDom()
    ? (document as unknown as { startViewTransition?: StartVT }).startViewTransition
    : undefined;
  if (!hasDom() || typeof start !== 'function' || isReduced()) {
    await apply();
    return;
  }
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const vt = start.call(document, apply);
  try {
    await vt.ready;
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      {
        duration: 500,
        easing: 'ease-out',
        pseudoElement: '::view-transition-new(root)',
      },
    );
  } catch {
    // Transition skipped; the theme change has still been applied.
  }
  await vt.finished.catch(() => undefined);
}
