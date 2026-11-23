/// <reference types="vite/client" />
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import themesCss from '@bonbon-ui/tokens/themes.css?raw';
import tokensCss from '@bonbon-ui/tokens/tokens.css?raw';

import { staggerIndex } from '../js/index.js';
import motionCss from '../../styles/motion.css?raw';

type Character = 'mechanical' | 'soft' | 'calm' | 'reduced';

/** Expected values from the token build: --bb-dur-* and --bb-stagger-* per data-motion character. */
const EXPECTED: Record<Character, { durationMs: number; staggerMs: number }> = {
  mechanical: { durationMs: 420, staggerMs: 40 },
  soft: { durationMs: 750, staggerMs: 60 },
  calm: { durationMs: 300, staggerMs: 25 },
  reduced: { durationMs: 0.01, staggerMs: 0 },
};

const toMs = (computed: string): number => {
  const value = parseFloat(computed);
  return computed.trim().endsWith('ms') ? value : value * 1000;
};

let style: HTMLStyleElement;
const fixtures: HTMLElement[] = [];

function wrapperFor(motion: Character): HTMLElement {
  const wrap = document.createElement('div');
  wrap.dataset['motion'] = motion;
  document.body.append(wrap);
  fixtures.push(wrap);
  return wrap;
}

beforeAll(() => {
  style = document.createElement('style');
  style.textContent = [tokensCss, themesCss, motionCss].join('\n');
  document.head.append(style);
});

afterAll(() => {
  style.remove();
  for (const f of fixtures) f.remove();
});

describe('CSS motion primitives per data-motion character', () => {
  for (const motion of Object.keys(EXPECTED) as Character[]) {
    it(`data-motion="${motion}" resolves the transition duration`, () => {
      const wrap = wrapperFor(motion);
      const lift = document.createElement('div');
      lift.className = 'bb-lift';
      wrap.append(lift);
      // .bb-lift transitions `translate` and `box-shadow` over var(--bb-dur); both are equal.
      const first = getComputedStyle(lift).transitionDuration.split(',')[0] ?? '';
      expect(toMs(first.trim())).toBeCloseTo(EXPECTED[motion].durationMs, 3);
    });

    it(`data-motion="${motion}" resolves the stagger step per child`, () => {
      const wrap = wrapperFor(motion);
      const list = document.createElement('ul');
      list.className = 'bb-stagger';
      wrap.append(list);
      for (let i = 0; i < 12; i++) list.append(document.createElement('li'));
      // Without sibling-index() support the JS fallback must set --bb-i; it is a no-op otherwise.
      if (!CSS.supports('order', 'calc(sibling-index() * 1)')) staggerIndex(list);

      const { staggerMs } = EXPECTED[motion];
      const delays = Array.from(list.children, (li) =>
        toMs(getComputedStyle(li).transitionDelay.split(',')[0]?.trim() ?? '0s'),
      );
      // --bb-stagger-max is 8, so children past the eighth share the same delay.
      delays.forEach((delay, i) => {
        expect(delay, `child ${i}`).toBeCloseTo(Math.min(i, 8) * staggerMs, 3);
      });
    });
  }

  it('reduced keeps the animation-delay on the same stagger step as transition-delay', () => {
    const wrap = wrapperFor('reduced');
    const list = document.createElement('ul');
    list.className = 'bb-stagger';
    wrap.append(list);
    for (let i = 0; i < 3; i++) list.append(document.createElement('li'));
    if (!CSS.supports('order', 'calc(sibling-index() * 1)')) staggerIndex(list);
    const last = list.lastElementChild as HTMLElement;
    expect(toMs(getComputedStyle(last).animationDelay.split(',')[0]?.trim() ?? '0s')).toBe(0);
  });
});
