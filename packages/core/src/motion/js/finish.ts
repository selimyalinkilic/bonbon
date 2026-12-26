import { isReduced, readMotion } from './env.js';

/**
 * Resolves when the transitions that a change on `host` just started are over, or at once when
 * motion is reduced. Never later than the duration allows, so a hidden page does not hang.
 */
export async function finishTransitions(host: HTMLElement): Promise<void> {
  if (isReduced(host)) return;
  const root = host.shadowRoot ?? host;
  const limit = readMotion(host).duration + 100;
  const running = [...host.getAnimations(), ...root.getAnimations()].filter(
    (a) => a instanceof CSSTransition,
  );
  await Promise.race([
    Promise.allSettled(running.map((a) => a.finished)),
    new Promise((resolve) => setTimeout(resolve, limit)),
  ]);
}
