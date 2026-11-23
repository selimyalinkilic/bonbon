// Runs in the reduced-motion browser project (see packages/core/vitest.config.ts).
import { afterEach, describe, expect, it } from 'vitest';
import bell from '@bonbon-ui/icons/icons/bell.js';
import check from '@bonbon-ui/icons/icons/check.js';

import { registerIcons } from '../../../internal/icon.js';
import '../index.js';
import tokensCss from '@bonbon-ui/tokens/tokens.css?inline';
import themesCss from '@bonbon-ui/tokens/themes.css?inline';

import type { BbIcon } from '../class.js';

const tokens = document.createElement('style');
tokens.textContent = `${tokensCss}\n${themesCss}`;
document.head.append(tokens);

const ANIMATIONS = ['draw', 'flip', 'shake', 'spin', 'pop', 'press'] as const;

const svgOf = (el: BbIcon): SVGSVGElement => el.shadowRoot!.querySelector('svg') as SVGSVGElement;

async function mount(attrs: Record<string, string>): Promise<BbIcon> {
  const el = document.createElement('bb-icon') as BbIcon;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-motion');
});

describe('bb-icon animations under reduced motion', () => {
  for (const animation of ANIMATIONS) {
    it(`${animation}: stays still under data-motion="reduced"`, async () => {
      document.documentElement.setAttribute('data-motion', 'reduced');
      registerIcons({ check, bell });
      const el = await mount({
        name: animation === 'shake' ? 'bell' : 'check',
        animation,
        trigger: 'always',
        label: 'x',
      });
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      const svg = svgOf(el);
      const animated = svg
        .getAnimations({ subtree: true })
        .filter((a) => a.playState !== 'finished');
      expect(animated.map((a) => ('animationName' in a ? a.animationName : 'transition'))).toEqual(
        [],
      );
      for (const node of [
        svg,
        ...svg.querySelectorAll('path, circle, rect, line, polyline, polygon, ellipse'),
      ]) {
        expect(getComputedStyle(node).animationName).toBe('none');
      }
    });
  }
});
