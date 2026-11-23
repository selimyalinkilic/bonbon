import { afterEach, describe, expect, it, vi } from 'vitest';

import { celebrate as celebrateNow } from '../js/celebrate.js';
import { animateLayout, celebrate, staggerIndex, themeReveal } from '../js/index.js';

const CONFETTI = 'body > i[aria-hidden="true"]';

function makeList(count = 3): HTMLUListElement {
  const ul = document.createElement('ul');
  ul.style.cssText = 'position:absolute;top:0;left:0;margin:0;padding:0;list-style:none';
  for (let i = 0; i < count; i++) {
    const li = document.createElement('li');
    li.style.cssText = 'height:40px;width:120px;margin-bottom:8px';
    li.textContent = `item ${i}`;
    ul.append(li);
  }
  document.body.append(ul);
  return ul;
}

function reverseChildren(ul: HTMLElement): void {
  ul.prepend(...Array.from(ul.children).reverse());
}

/**
 * Disable the native View Transitions API (FLIP fallback). Chromium also exposes
 * Element.startViewTransition, which animateLayout prefers for light-DOM containers, so both
 * the document and the container are stubbed.
 */
function withoutViewTransitions(container?: HTMLElement): void {
  Object.defineProperty(document, 'startViewTransition', { value: undefined, configurable: true });
  if (container) {
    Object.defineProperty(container, 'startViewTransition', {
      value: undefined,
      configurable: true,
    });
  }
}

afterEach(() => {
  delete (document as unknown as { startViewTransition?: unknown }).startViewTransition;
  document.documentElement.removeAttribute('data-motion');
  document.querySelectorAll('ul, div[data-fixture]').forEach((n) => n.remove());
  document.querySelectorAll(CONFETTI).forEach((n) => n.remove());
  vi.restoreAllMocks();
});

describe('animateLayout', () => {
  it('falls back to FLIP when startViewTransition is removed, reorders and clears data-animating', async () => {
    const ul = makeList();
    withoutViewTransitions(ul);
    const before = Array.from(ul.children).map((c) => c.textContent);
    const animate = vi.spyOn(Element.prototype, 'animate');
    // Observe the attribute as it is set and cleared while the transforms run.
    const seenAnimating: boolean[] = [];
    const observer = new MutationObserver(() => {
      seenAnimating.push(ul.hasAttribute('data-animating'));
    });
    observer.observe(ul, { attributes: true, attributeFilter: ['data-animating'] });

    await animateLayout(ul, () => reverseChildren(ul));

    expect(before).toEqual(['item 0', 'item 1', 'item 2']);
    expect(Array.from(ul.children).map((c) => c.textContent)).toEqual([
      'item 2',
      'item 1',
      'item 0',
    ]);
    expect(animate).toHaveBeenCalled();
    observer.disconnect();
    // data-animating was observed on while the transforms ran, and is gone once they finish.
    expect(seenAnimating).toContain(true);
    expect(ul.hasAttribute('data-animating')).toBe(false);
  });

  it('uses the native View Transition when available and still clears data-animating', async () => {
    const ul = makeList();
    const spy = vi.spyOn(
      ul as unknown as { startViewTransition: () => unknown },
      'startViewTransition',
    );
    const docSpy = vi.spyOn(document, 'startViewTransition');

    await animateLayout(ul, () => reverseChildren(ul));

    expect(spy).toHaveBeenCalledTimes(1);
    expect(docSpy).not.toHaveBeenCalled();
    expect(Array.from(ul.children).map((c) => c.textContent)[0]).toBe('item 2');
    expect(ul.hasAttribute('data-animating')).toBe(false);
  });

  it('runs mutate without animating when data-motion="reduced" is set on the container', async () => {
    withoutViewTransitions();
    const ul = makeList();
    ul.dataset['motion'] = 'reduced';
    const animate = vi.spyOn(Element.prototype, 'animate');
    const mutate = vi.fn(() => reverseChildren(ul));

    await animateLayout(ul, mutate);

    expect(mutate).toHaveBeenCalledTimes(1);
    expect(animate).not.toHaveBeenCalled();
    expect(Array.from(ul.children).map((c) => c.textContent)[0]).toBe('item 2');
    expect(ul.hasAttribute('data-animating')).toBe(false);
  });
});

describe('celebrate', () => {
  it('creates at most 24 pieces even when more are requested, and removes all of them', async () => {
    const el = document.createElement('button');
    el.textContent = 'Kutla';
    document.body.append(el);

    const done = celebrateNow(el, { count: 40 });
    // Nodes are created synchronously, before the animation promise is awaited.
    expect(document.querySelectorAll(CONFETTI)).toHaveLength(24);

    await done;
    expect(document.querySelectorAll(CONFETTI)).toHaveLength(0);
    el.remove();
  });

  it('defaults to 24 pieces when no count is given', async () => {
    const el = document.createElement('button');
    document.body.append(el);

    const done = celebrateNow(el);
    expect(document.querySelectorAll(CONFETTI)).toHaveLength(24);

    await done;
    expect(document.querySelectorAll(CONFETTI)).toHaveLength(0);
    el.remove();
  });

  it('the lazy index export cleans up every piece it creates', async () => {
    const el = document.createElement('button');
    document.body.append(el);

    await celebrate(el, { count: 40 });

    expect(document.querySelectorAll(CONFETTI)).toHaveLength(0);
    el.remove();
  });

  it('creates no pieces under data-motion="reduced" and resolves', async () => {
    const el = document.createElement('button');
    el.dataset['motion'] = 'reduced';
    document.body.append(el);

    await celebrate(el, { count: 24 });

    expect(document.querySelectorAll(CONFETTI)).toHaveLength(0);
    el.remove();
  });
});

describe('themeReveal', () => {
  it('runs apply through the View Transition when available', async () => {
    const apply = vi.fn();
    const spy = vi.spyOn(document, 'startViewTransition');

    await themeReveal(20, 20, apply);

    expect(spy).toHaveBeenCalledTimes(1);
    expect(apply).toHaveBeenCalledTimes(1);
  });

  it('runs apply directly when startViewTransition is missing', async () => {
    withoutViewTransitions();
    const apply = vi.fn();

    await themeReveal(20, 20, apply);

    expect(apply).toHaveBeenCalledTimes(1);
  });

  it('runs apply directly under data-motion="reduced" without starting a transition', async () => {
    document.documentElement.dataset['motion'] = 'reduced';
    const spy = vi.spyOn(document, 'startViewTransition');
    const apply = vi.fn();

    await themeReveal(20, 20, apply);

    expect(spy).not.toHaveBeenCalled();
    expect(apply).toHaveBeenCalledTimes(1);
  });
});

describe('staggerIndex', () => {
  it('sets --bb-i in order when sibling-index() is unsupported and stops observing on request', async () => {
    vi.spyOn(CSS, 'supports').mockReturnValue(false);
    const ul = makeList(3);

    const stop = staggerIndex(ul, true);
    expect(
      Array.from(ul.children, (c) => (c as HTMLElement).style.getPropertyValue('--bb-i')),
    ).toEqual(['0', '1', '2']);

    const li = document.createElement('li');
    ul.append(li);
    // MutationObserver callbacks are microtasks; the observer re-indexes the new child.
    await Promise.resolve();
    expect((li as HTMLElement).style.getPropertyValue('--bb-i')).toBe('3');
    stop();
  });

  it('leaves children untouched when sibling-index() is supported', () => {
    vi.spyOn(CSS, 'supports').mockReturnValue(true);
    const ul = makeList(2);

    staggerIndex(ul);

    expect((ul.children[0] as HTMLElement).style.getPropertyValue('--bb-i')).toBe('');
  });
});
