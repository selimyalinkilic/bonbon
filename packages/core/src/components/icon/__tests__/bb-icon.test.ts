import { afterEach, describe, expect, it } from 'vitest';
import * as icons from '@bonbon-ui/icons';
import spriteUrl from '@bonbon-ui/icons/sprite.svg?url';
import tokensCss from '@bonbon-ui/tokens/tokens.css?inline';
import themesCss from '@bonbon-ui/tokens/themes.css?inline';
import check from '@bonbon-ui/icons/icons/check.js';

import { registerIcons, setIconSprite } from '../../../internal/icon.js';
import { setIconResolver } from '../resolver.js';
import { BbIcon } from '../class.js';
import '../index.js';

const tokens = document.createElement('style');
tokens.textContent = `${tokensCss}\n${themesCss}`;
document.head.append(tokens);

const mounted: HTMLElement[] = [];

/** Mount a `<bb-icon>` with the given attributes and wait until its render settles. */
async function mount(attrs: Record<string, string> = {}): Promise<BbIcon> {
  const el = document.createElement('bb-icon') as BbIcon;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.append(el);
  mounted.push(el);
  await el.updateComplete;
  return el;
}

const svgOf = (el: BbIcon): SVGSVGElement => el.shadowRoot!.querySelector('svg') as SVGSVGElement;

afterEach(() => {
  for (const el of mounted.splice(0)) el.remove();
  setIconSprite(undefined);
  setIconResolver(undefined);
  document.documentElement.removeAttribute('data-motion');
});

describe('bb-icon labelling', () => {
  it('is decorative by default: aria-hidden="true" and no role', async () => {
    const el = await mount({ name: 'check' });
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.hasAttribute('role')).toBe(false);
    expect(el.hasAttribute('aria-label')).toBe(false);
  });

  it('with label: role="img" and aria-label, no aria-hidden', async () => {
    registerIcons({ check });
    const el = await mount({ name: 'check', label: 'Tamam' });
    expect(el.getAttribute('role')).toBe('img');
    expect(el.getAttribute('aria-label')).toBe('Tamam');
    expect(el.hasAttribute('aria-hidden')).toBe(false);
  });

  it('removing the label makes the icon decorative again', async () => {
    registerIcons({ check });
    const el = await mount({ name: 'check', label: 'Tamam' });
    el.label = '';
    await el.updateComplete;
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.hasAttribute('role')).toBe(false);
    expect(el.hasAttribute('aria-label')).toBe(false);
  });
});

describe('bb-icon resolution modes', () => {
  it('registered: resolves a registered icon, sets data-state="ready" and emits bb-icon-load', async () => {
    registerIcons({ check });
    const el = document.createElement('bb-icon') as BbIcon;
    const loads: string[] = [];
    el.addEventListener('bb-icon-load', (e) => loads.push((e as CustomEvent).detail.name));
    el.setAttribute('name', 'check');
    document.body.append(el);
    mounted.push(el);
    await el.updateComplete;
    expect(el.getAttribute('data-state')).toBe('ready');
    expect(svgOf(el).querySelector('path')).not.toBeNull();
    expect(loads).toEqual(['check']);
  });

  it('missing: unknown name gives data-state="missing" and emits bb-icon-error', async () => {
    const el = document.createElement('bb-icon') as BbIcon;
    const errors: string[] = [];
    el.addEventListener('bb-icon-error', (e) => errors.push((e as CustomEvent).detail.name));
    el.setAttribute('name', 'no-such-icon');
    document.body.append(el);
    mounted.push(el);
    await el.updateComplete;
    expect(el.getAttribute('data-state')).toBe('missing');
    expect(svgOf(el).childElementCount).toBe(0);
    expect(errors).toEqual(['no-such-icon']);
  });

  it('missing: an invalid name (not kebab-case) is missing too', async () => {
    const el = await mount({ name: 'Bad Name' });
    expect(el.getAttribute('data-state')).toBe('missing');
  });

  it('lazy: an unregistered name is loaded by the lazy resolver', async () => {
    await import('../lazy/index.js');
    const el = document.createElement('bb-icon') as BbIcon;
    el.setAttribute('name', 'bell');
    document.body.append(el);
    mounted.push(el);
    await expect.poll(() => el.getAttribute('data-state')).toBe('ready');
    expect(svgOf(el).innerHTML).toContain('<path');
  });

  it('lazy: a name the resolver does not know ends as missing', async () => {
    setIconResolver(async () => undefined);
    const el = document.createElement('bb-icon') as BbIcon;
    el.setAttribute('name', 'no-such-icon');
    document.body.append(el);
    mounted.push(el);
    await expect.poll(() => el.getAttribute('data-state')).toBe('missing');
  });

  it('sprite: an unregistered name renders a <use> into the sprite symbol', async () => {
    setIconSprite(spriteUrl);
    const el = await mount({ name: 'heart' });
    expect(el.getAttribute('data-state')).toBe('ready');
    const use = svgOf(el).querySelector('use');
    expect(use?.getAttribute('href')).toBe(`${spriteUrl}#bb-heart`);
  });

  it('sprite: the aliases resolve to their drawn glyph', async () => {
    setIconSprite(spriteUrl);
    const el = await mount({ name: 'success' });
    expect(el.getAttribute('data-state')).toBe('ready');
    expect(svgOf(el).querySelector('use')?.getAttribute('href')).toBe(
      `${spriteUrl}#bb-circle-check`,
    );
  });
});

describe('geçici takma ad (temporary aliases: success, warning, error)', () => {
  it('geçici takma ad: registered alias renders the drawn icon it points to', async () => {
    registerIcons({ circleCheck: icons.iconCircleCheck });
    const el = await mount({ name: 'success' });
    expect(el.getAttribute('data-state')).toBe('ready');
    expect(svgOf(el).innerHTML).toContain(icons.iconCircleCheck.body.slice(0, 20));
  });

  it('geçici takma ad: warning and error resolve to alert and circle-x', async () => {
    registerIcons({ alert: icons.iconAlert, circleX: icons.iconCircleX });
    expect((await mount({ name: 'warning' })).getAttribute('data-state')).toBe('ready');
    expect((await mount({ name: 'error' })).getAttribute('data-state')).toBe('ready');
  });
});

describe('bb-icon animations (normal motion)', () => {
  it('control: without reduced motion, spin runs a CSS animation', async () => {
    registerIcons({ loader: icons.iconLoader });
    const el = document.createElement('bb-icon') as BbIcon;
    el.setAttribute('name', 'loader');
    el.setAttribute('animation', 'spin');
    el.setAttribute('trigger', 'always');
    document.body.append(el);
    mounted.push(el);
    await el.updateComplete;
    const running = svgOf(el)
      .getAnimations({ subtree: true })
      .filter((a) => a.playState === 'running');
    expect(running.length).toBeGreaterThan(0);
  });
});

describe('bb-icon exposes no colour attribute', () => {
  it('has no tint, color or fill property', () => {
    const props = [...BbIcon.elementProperties.keys()].map(String);
    for (const forbidden of ['tint', 'color', 'fill']) expect(props).not.toContain(forbidden);
  });

  it('a tint attribute does not change the drawn colour (stroke stays currentColor)', async () => {
    registerIcons({ check });
    const el = await mount({ name: 'check', tint: 'rgb(255, 0, 0)' });
    el.style.color = 'rgb(1, 2, 3)';
    await el.updateComplete;
    expect(getComputedStyle(svgOf(el)).stroke).toBe('rgb(1, 2, 3)');
  });
});
