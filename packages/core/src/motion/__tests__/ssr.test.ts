// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

import { animateLayout, celebrate, staggerIndex, themeReveal } from '../js/index.js';

// Runs in Node without a DOM (SSR). Helpers must resolve immediately and still run mutate/apply.
describe('motion helpers in Node (SSR)', () => {
  it('animateLayout runs mutate and resolves', async () => {
    const mutate = vi.fn();
    await expect(animateLayout({} as HTMLElement, mutate)).resolves.toBeUndefined();
    expect(mutate).toHaveBeenCalledTimes(1);
  });

  it('themeReveal runs apply and resolves', async () => {
    const apply = vi.fn();
    await expect(themeReveal(0, 0, apply)).resolves.toBeUndefined();
    expect(apply).toHaveBeenCalledTimes(1);
  });

  it('celebrate resolves without touching the DOM', async () => {
    await expect(celebrate({} as HTMLElement, { count: 24 })).resolves.toBeUndefined();
  });

  it('staggerIndex returns a no-op stop function', () => {
    const stop = staggerIndex({} as HTMLElement, true);
    expect(() => stop()).not.toThrow();
  });
});
