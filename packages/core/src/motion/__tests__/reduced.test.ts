import { afterEach, describe, expect, it, vi } from 'vitest';

import { animateLayout, celebrate, staggerIndex, themeReveal } from '../js/index.js';

// This file runs in a browser context with reducedMotion: 'reduce' (see the motion-reduced
// project). The precondition below fails loudly if the emulation did not apply.
const CONFETTI = 'body > i[aria-hidden="true"]';

afterEach(() => {
  vi.restoreAllMocks();
  document.querySelectorAll('ul').forEach((n) => n.remove());
});

describe('reduced motion (prefers-reduced-motion: reduce)', () => {
  it('precondition: the OS preference is reduce in this context', () => {
    expect(matchMedia('(prefers-reduced-motion: reduce)').matches).toBe(true);
  });

  it('animateLayout runs mutate, skips WAAPI and resolves at once', async () => {
    const ul = document.createElement('ul');
    ul.innerHTML = '<li>a</li><li>b</li>';
    document.body.append(ul);
    const animate = vi.spyOn(Element.prototype, 'animate');

    await animateLayout(ul, () => ul.prepend(ul.lastElementChild!));

    expect(ul.firstElementChild?.textContent).toBe('b');
    expect(animate).not.toHaveBeenCalled();
    expect(ul.hasAttribute('data-animating')).toBe(false);
  });

  it('celebrate creates no confetti pieces and resolves', async () => {
    const el = document.createElement('button');
    document.body.append(el);

    await celebrate(el, { count: 24 });

    expect(document.querySelectorAll(CONFETTI)).toHaveLength(0);
    el.remove();
  });

  it('themeReveal applies the theme without starting a View Transition', async () => {
    const spy = vi.spyOn(document, 'startViewTransition');
    const apply = vi.fn();

    await themeReveal(0, 0, apply);

    expect(apply).toHaveBeenCalledTimes(1);
    expect(spy).not.toHaveBeenCalled();
  });

  it('staggerIndex still returns a stop function', () => {
    const ul = document.createElement('ul');
    document.body.append(ul);
    const stop = staggerIndex(ul, true);
    expect(typeof stop).toBe('function');
    stop();
  });
});
